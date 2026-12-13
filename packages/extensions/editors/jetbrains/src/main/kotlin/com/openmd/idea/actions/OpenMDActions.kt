package com.openmd.idea.actions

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
import com.openmd.idea.OpenMDCli
import com.openmd.idea.OpenMDSettings
import java.io.File

private fun notify(
    project: Project,
    message: String,
    type: NotificationType = NotificationType.INFORMATION,
) {
    ApplicationManager.getApplication().invokeLater {
        NotificationGroupManager.getInstance().getNotificationGroup("open-md")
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
    OpenMDCli.resolvePath(projectBase(project), OpenMDSettings.contentDir)

private fun outputDir(project: Project): String =
    OpenMDCli.resolvePath(projectBase(project), OpenMDSettings.outputDir)

/** Runs a `open-md` CLI command off the EDT and reports the outcome. */
private fun runCli(
    project: Project,
    args: List<String>,
    onSuccess: ((String) -> Unit)? = null,
) {
    val cmd = listOf(OpenMDSettings.cliPath) + args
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
                    else notifyInfo(project, "open-md ${args.first()} succeeded")
                } else {
                    notifyError(
                        project,
                        "open-md ${args.joinToString(" ")} failed (exit $code):\n${output.take(500)}",
                    )
                }
            }
        } catch (e: Exception) {
            ApplicationManager.getApplication().invokeLater {
                notifyError(
                    project,
                    "Failed to run open-md: ${e.message} — install it or set the CLI path in Settings → Tools → open-md",
                )
            }
        }
    }
}

/** `open-md build <content> -o <output>` in the project base directory. */
class BuildSiteAction : AnAction(
    "Build Site",
    "Build the Markdown site with open-md build",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        runCli(
            project,
            OpenMDCli.buildArgs(contentDir(project), outputDir(project)),
        ) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "open-md build finished")
        }
    }
}

/** `open-md graph <content> -o <output>` — emits graph.html/json/dot. */
class BuildGraphAction : AnAction(
    "Build Link Graph",
    "Build the page-link graph with open-md graph",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        runCli(
            project,
            OpenMDCli.graphArgs(contentDir(project), outputDir(project)),
        ) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "open-md graph finished")
        }
    }
}

/** `open-md serve <content> -o <output> -p <port>` — long-running; the
 * process is detached and the browser opens the local URL. */
class ServeSiteAction : AnAction(
    "Serve Site",
    "Build then serve the site locally with open-md serve",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        val port = OpenMDSettings.servePort
        val cmd =
            listOf(OpenMDSettings.cliPath) +
                OpenMDCli.serveArgs(contentDir(project), outputDir(project), port)
        ApplicationManager.getApplication().executeOnPooledThread {
            try {
                val pb = ProcessBuilder(cmd).redirectErrorStream(true)
                pb.directory(File(projectBase(project) ?: "."))
                pb.start()
                ApplicationManager.getApplication().invokeLater {
                    notifyInfo(project, "open-md serve: http://localhost:$port")
                    com.intellij.ide.BrowserUtil.browse(
                        java.net.URI.create("http://localhost:$port"),
                    )
                }
            } catch (ex: Exception) {
                ApplicationManager.getApplication().invokeLater {
                    notifyError(project, "Failed to run open-md serve: ${ex.message}")
                }
            }
        }
    }
}

/** `open-md init <dir>` — scaffold a starter project in a chosen dir. */
class InitSiteAction : AnAction(
    "Init open-md Site",
    "Scaffold a starter open-md project",
    null,
) {
    override fun update(e: AnActionEvent) {
        e.presentation.isEnabledAndVisible = e.project != null
    }

    override fun actionPerformed(e: AnActionEvent) {
        val project = e.project ?: return
        val base = projectBase(project) ?: return
        runCli(project, OpenMDCli.initArgs(base)) { output ->
            notifyInfo(project, output.lineSequence().lastOrNull() ?: "open-md init finished")
        }
    }
}

private fun markdownFile(e: AnActionEvent): VirtualFile? {
    val file = e.getData(CommonDataKeys.VIRTUAL_FILE)
    return file?.takeIf { it.extension.equals("md", ignoreCase = true) }
}

/** `open-md format -` on the current Markdown document — stdin → stdout,
 * the formatted text replaces the document in a write action. */
class FormatMarkdownAction : AnAction(
    "Format Markdown",
    "Format the current Markdown file with open-md format",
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
        val cmd = listOf(OpenMDSettings.cliPath) + OpenMDCli.formatArgs()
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
                            "open-md format failed (exit $code):\n${output.take(500)}",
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
                        "Failed to run open-md format: ${ex.message} — install it or set the CLI path in Settings → Tools → open-md",
                    )
                }
            }
        }
    }
}
