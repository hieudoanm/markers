package com.markers.idea.actions

import com.intellij.notification.NotificationGroupManager
import com.intellij.notification.NotificationType
import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.actionSystem.CommonDataKeys
import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.command.WriteCommandAction
import com.intellij.openapi.fileEditor.FileDocumentManager
import com.intellij.openapi.project.Project
import com.intellij.openapi.vfs.VirtualFile
import com.markers.idea.MarkersCli
import com.markers.idea.MarkersSettings
import java.io.File

private fun notify(
    project: Project,
    message: String,
    type: NotificationType = NotificationType.INFORMATION,
) {
    ApplicationManager.getApplication().invokeLater {
        NotificationGroupManager.getInstance().getNotificationGroup("markers")
            ?.createNotification(message, type)
            ?.notify(project)
    }
}

private fun notifyError(project: Project, message: String) =
    notify(project, message, NotificationType.ERROR)

private fun notifyInfo(project: Project, message: String) =
    notify(project, message, NotificationType.INFORMATION)

private fun projectBase(project: Project): String? = project.basePath

private fun contentDir(project: Project): String =
    MarkersCli.resolvePath(projectBase(project), MarkersSettings.contentDir)

private fun outputDir(project: Project): String =
    MarkersCli.resolvePath(projectBase(project), MarkersSettings.outputDir)

/** Runs a `markers` CLI command off the EDT and reports the outcome. */
private fun runCli(
    project: Project,
    args: List<String>,
    onSuccess: ((String) -> Unit)? = null,
) {
    val cmd = listOf(MarkersSettings.cliPath) + args
    ApplicationManager.getApplication().executeOnPooledThread {
        try {
            val pb = ProcessBuilder(cmd).redirectErrorStream(true)
            pb.directory(File(projectBase(project) ?: "."))
            val proc = pb.start()
            val output = proc.inputStream.bufferedReader().readText()
            val code = proc.waitFor()
            ApplicationManager.getApplication().invokeLater {
                if (code == 0) {
                    if (onSuccess != null) onSuccess(output)
                    else notifyInfo(project, "markers ${args.first()} succeeded")
                } else {
                    notifyError(
                        project,
                        "markers ${args.joinToString(" ")} failed (exit $code):\n${output.take(500)}",
                    )
                }
            }
        } catch (e: Exception) {
            ApplicationManager.getApplication().invokeLater {
                notifyError(
                    project,
                    "Failed to run markers: ${e.message} — install it or set the CLI path in Settings → Tools → markers",
                )
            }
        }
    }
}

/** `markers build <content> -o <output>` in the project base directory. */
class BuildSiteAction : AnAction(
    "Build Site",
    "Build the Markdown site with markers build",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        runCli(
            project,
            MarkersCli.buildArgs(contentDir(project), outputDir(project)),
        ) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "markers build finished")
        }
    }
}

/** `markers graph <content> -o <output>` — emits graph.html/json/dot. */
class BuildGraphAction : AnAction(
    "Build Link Graph",
    "Build the page-link graph with markers graph",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        runCli(
            project,
            MarkersCli.graphArgs(contentDir(project), outputDir(project)),
        ) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "markers graph finished")
        }
    }
}

/** `markers serve <content> -o <output> -p <port>` — long-running; the
 * process is detached and the browser opens the local URL. */
class ServeSiteAction : AnAction(
    "Serve Site",
    "Build then serve the site locally with markers serve",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        val port = MarkersSettings.servePort
        val cmd =
            listOf(MarkersSettings.cliPath) +
                MarkersCli.serveArgs(contentDir(project), outputDir(project), port)
        ApplicationManager.getApplication().executeOnPooledThread {
            try {
                val pb = ProcessBuilder(cmd).redirectErrorStream(true)
                pb.directory(File(projectBase(project) ?: "."))
                pb.start()
                ApplicationManager.getApplication().invokeLater {
                    notifyInfo(project, "markers serve: http://localhost:$port")
                    com.intellij.ide.BrowserUtil.browse(
                        java.net.URI.create("http://localhost:$port"),
                    )
                }
            } catch (ex: Exception) {
                ApplicationManager.getApplication().invokeLater {
                    notifyError(project, "Failed to run markers serve: ${ex.message}")
                }
            }
        }
    }
}

/** `markers init <dir>` — scaffold a starter project in a chosen dir. */
class InitSiteAction : AnAction(
    "Init markers Site",
    "Scaffold a starter markers project",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        val base = projectBase(project) ?: return
        runCli(project, MarkersCli.initArgs(base)) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "markers init finished")
        }
    }
}

private fun markdownFile(e: AnActionEvent): VirtualFile? {
    val file = e.getData(CommonDataKeys.VIRTUAL_FILE)
    return file?.takeIf { it.extension.equals("md", ignoreCase = true) }
}

/** `markers format -` on the current Markdown document — stdin → stdout,
 * the formatted text replaces the document in a write action. */
class FormatMarkdownAction : AnAction(
    "Format Markdown",
    "Format the current Markdown file with markers format",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null && markdownFile(e) != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        val file = markdownFile(e) ?: return
        val doc = FileDocumentManager.getInstance().getDocument(file) ?: return
        val text = doc.text
        val cmd = listOf(MarkersSettings.cliPath) + MarkersCli.formatArgs()
        ApplicationManager.getApplication().executeOnPooledThread {
            try {
                val proc = ProcessBuilder(cmd).redirectErrorStream(true).start()
                proc.outputStream.use { it.write(text.toByteArray()) }
                val output = proc.inputStream.bufferedReader().readText()
                val code = proc.waitFor()
                ApplicationManager.getApplication().invokeLater {
                    if (code != 0) {
                        notifyError(
                            project,
                            "markers format failed (exit $code):\n${output.take(500)}",
                        )
                    } else if (output != text) {
                        WriteCommandAction.runWriteCommandAction(project) {
                            doc.setText(output)
                        }
                        notifyInfo(project, "Formatted ${file.name}")
                    }
                }
            } catch (ex: Exception) {
                ApplicationManager.getApplication().invokeLater {
                    notifyError(
                        project,
                        "Failed to run markers format: ${ex.message} — install it or set the CLI path in Settings → Tools → markers",
                    )
                }
            }
        }
    }
}
