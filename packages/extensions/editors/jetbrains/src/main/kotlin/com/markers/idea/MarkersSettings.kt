package com.markers.idea

import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.components.PersistentStateComponent
import com.intellij.openapi.components.State
import com.intellij.openapi.components.Storage

@State(name = "MarkersSettings", storages = [Storage("markers.xml")])
class MarkersSettings : PersistentStateComponent<MarkersSettings> {
    var cliPath: String = MarkersCli.DEFAULT_CLI
    var contentDir: String = MarkersCli.DEFAULT_CONTENT_DIR
    var outputDir: String = MarkersCli.DEFAULT_OUTPUT_DIR
    var servePort: Int = MarkersCli.DEFAULT_PORT

    override fun getState(): MarkersSettings = this
    override fun loadState(state: MarkersSettings) {
        cliPath = state.cliPath
        contentDir = state.contentDir
        outputDir = state.outputDir
        servePort = state.servePort
    }

    companion object {
        val instance: MarkersSettings
            get() = ApplicationManager.getApplication().getService(MarkersSettings::class.java)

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
