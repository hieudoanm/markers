package com.openmd.idea

import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.components.PersistentStateComponent
import com.intellij.openapi.components.State
import com.intellij.openapi.components.Storage

@State(name = "OpenMDSettings", storages = [Storage("openmd.xml")])
class OpenMDSettings : PersistentStateComponent<OpenMDSettings> {
    var cliPath: String = OpenMDCli.DEFAULT_CLI
    var contentDir: String = OpenMDCli.DEFAULT_CONTENT_DIR
    var outputDir: String = OpenMDCli.DEFAULT_OUTPUT_DIR
    var servePort: Int = OpenMDCli.DEFAULT_PORT

    override fun getState(): OpenMDSettings = this
    override fun loadState(state: OpenMDSettings) {
        cliPath = state.cliPath
        contentDir = state.contentDir
        outputDir = state.outputDir
        servePort = state.servePort
    }

    companion object {
        val instance: OpenMDSettings
            get() = ApplicationManager.getApplication().getService(OpenMDSettings::class.java)

        var cliPath: String
            get() = instance.cliPath
            set(value) {
                instance.cliPath = value
            }

        var contentDir: String
            get() = instance.contentDir
            set(value) {
                instance.contentDir = value
            }

        var outputDir: String
            get() = instance.outputDir
            set(value) {
                instance.outputDir = value
            }

        var servePort: Int
            get() = instance.servePort
            set(value) {
                instance.servePort = value
            }
    }
}
