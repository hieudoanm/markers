package com.openmd.idea

import com.intellij.openapi.options.Configurable
import com.intellij.openapi.options.ConfigurationException
import com.intellij.openapi.ui.TextFieldWithBrowseButton
import com.intellij.ui.components.JBLabel
import com.intellij.util.ui.FormBuilder
import java.awt.BorderLayout
import javax.swing.JComponent
import javax.swing.JPanel
import javax.swing.JTextField

class OpenMDSettingsConfigurable : Configurable {
    private val cliPathField = TextFieldWithBrowseButton().apply {
        text = OpenMDSettings.cliPath
    }
    private val contentDirField = JTextField(OpenMDSettings.contentDir)
    private val outputDirField = JTextField(OpenMDSettings.outputDir)
    private val portField = JTextField(OpenMDSettings.servePort.toString())
    private var panel: JPanel? = null

    override fun getDisplayName() = "OpenMD"

    override fun createComponent(): JComponent {
        val form = FormBuilder.createFormBuilder()
            .addLabeledComponent(JBLabel("open-md CLI path:"), cliPathField)
            .addLabeledComponent(JBLabel("Content directory:"), contentDirField)
            .addLabeledComponent(JBLabel("Output directory:"), outputDirField)
            .addLabeledComponent(JBLabel("Serve port:"), portField)
            .addComponentFillVertically(JPanel(), 0)
            .panel
        panel = JPanel(BorderLayout()).apply { add(form, BorderLayout.NORTH) }
        return panel!!
    }

    override fun isModified(): Boolean =
        cliPathField.text != OpenMDSettings.cliPath ||
            contentDirField.text != OpenMDSettings.contentDir ||
            outputDirField.text != OpenMDSettings.outputDir ||
            portField.text != OpenMDSettings.servePort.toString()

    @Throws(ConfigurationException::class)
    override fun apply() {
        OpenMDSettings.cliPath = cliPathField.text.trim().ifEmpty { OpenMDCli.DEFAULT_CLI }
        OpenMDSettings.contentDir = contentDirField.text.trim().ifEmpty { OpenMDCli.DEFAULT_CONTENT_DIR }
        OpenMDSettings.outputDir = outputDirField.text.trim().ifEmpty { OpenMDCli.DEFAULT_OUTPUT_DIR }
        OpenMDSettings.servePort = portField.text.trim().toIntOrNull() ?: OpenMDCli.DEFAULT_PORT
    }

    override fun reset() {
        cliPathField.text = OpenMDSettings.cliPath
        contentDirField.text = OpenMDSettings.contentDir
        outputDirField.text = OpenMDSettings.outputDir
        portField.text = OpenMDSettings.servePort.toString()
    }

    override fun disposeUIResources() {
        panel = null
    }
}
