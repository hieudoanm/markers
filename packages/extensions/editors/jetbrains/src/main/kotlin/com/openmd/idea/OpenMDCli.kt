package com.openmd.idea

/** Pure helpers shared by the plugin actions — kept IDE-free so they can be
 * unit-tested without the IntelliJ test framework. */
object OpenMDCli {
    const val DEFAULT_CLI = "open-md"
    const val DEFAULT_CONTENT_DIR = "docs"
    const val DEFAULT_OUTPUT_DIR = "dist"
    const val DEFAULT_PORT = 8080

    /** `open-md build <content> -o <output>` */
    fun buildArgs(contentDir: String, outputDir: String): List<String> =
        listOf("build", contentDir, "-o", outputDir)

    /** `open-md graph <content> -o <output>` (output may be a dir) */
    fun graphArgs(contentDir: String, outputDir: String): List<String> =
        listOf("graph", contentDir, "-o", outputDir)

    /** `open-md serve <content> -o <output> -p <port>` */
    fun serveArgs(contentDir: String, outputDir: String, port: Int): List<String> =
        listOf("serve", contentDir, "-o", outputDir, "-p", port.toString())

    /** `open-md init <dir>` — scaffold a starter project. */
    fun initArgs(dir: String): List<String> = listOf("init", dir)

    /** `open-md format -` — reads stdin, writes formatted Markdown to stdout. */
    fun formatArgs(): List<String> = listOf("format", "-")

    /** Resolves a configured dir against the project base path; absolute
     * configured paths pass through unchanged. */
    fun resolvePath(projectBase: String?, configured: String): String {
        val file = java.io.File(configured)
        if (file.isAbsolute || projectBase == null) return configured
        return java.io.File(projectBase, configured).absolutePath
    }
}
