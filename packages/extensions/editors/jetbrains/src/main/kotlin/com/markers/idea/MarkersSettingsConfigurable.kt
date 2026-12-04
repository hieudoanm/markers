package com.markers.idea

import com.intellij.openapi.options.Configurable
import com.intellij.openapi.options.ConfigurationException
import com.intellij.openapi.ui.TextFieldWithBrowseButton
import com.intellij.ui.components.JBLabel
import com.intellij.util.ui.FormBuilder
import java.awt.BorderLayout
import javax.swing.JComponent
import javax.swing.JPanel
import javax.swing.JTextField

class MarkersSettingsConfigurable : Configurable {
    private val cliPathField = TextFieldWithBrowseButton().apply {
        text = MarkersSettings.cliPath
    }
    private val contentDirField = JTextField(MarkersSettings.contentDir)
    private val outputDirField = JTextField(MarkersSettings.outputDir)
    private val portField = JTextField(MarkersSettings.servePort.toString())
    private var panel: JPanel? = null

    override fun getDisplayName() = "markers"

    override fun createComponent(): JComponent {
        val form = FormBuilder.createFormBuilder()
            .addLabeledComponent(JBLabel("markers CLI path:"), cliPathField)
            .addLabeledComponent(JBLabel("Content directory:"), contentDirField)
            .addLabeledComponent(JBLabel("Output directory:"), outputDirField)
            .addLabeledComponent(JBLabel("Serve port:"), portField)
            .addComponentFillVertically(JPanel(), 0)
            .panel
        panel = JPanel(BorderLayout()).apply { add(form, BorderLayout.NORTH) }
        return panel!!
    }

    override fun isModified(): Boolean =
        cliPathField.text != MarkersSettings.cliPath ||
            contentDirField.text != MarkersSettings.contentDir ||
            outputDirField.text != MarkersSettings.outputDir ||
            portField.text != MarkersSettings.servePort.toString()

    @Throws(ConfigurationException::class)
    override fun apply() {
        MarkersSettings.cliPath = cliPathField.text.trim().ifEmpty { MarkersCli.DEFAULT_CLI }
        MarkersSettings.contentDir = contentDirField.text.trim().ifEmpty { MarkersCli.DEFAULT_CONTENT_DIR }
        MarkersSettings.outputDir = outputDirField.text.trim().ifEmpty { MarkersCli.DEFAULT_OUTPUT_DIR }
        MarkersSettings.servePort = portField.text.trim().toIntOrNull() ?: MarkersCli.DEFAULT_PORT
    }

    override fun reset() {
        cliPathField.text = MarkersSettings.cliPath
        contentDirField.text = MarkersSettings.contentDir
        outputDirField.text = MarkersSettings.outputDir
        portField.text = MarkersSettings.servePort.toString()
    }

    override fun disposeUIResources() {
        panel = null
    }
}
