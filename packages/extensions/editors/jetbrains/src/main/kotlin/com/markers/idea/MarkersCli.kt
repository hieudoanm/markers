package com.markers.idea

/** Pure helpers shared by the plugin actions — kept IDE-free so they can be
 * unit-tested without the IntelliJ test framework. */
object MarkersCli {
    const val DEFAULT_CLI = "markers"
    const val DEFAULT_CONTENT_DIR = "docs"
    const val DEFAULT_OUTPUT_DIR = "dist"
    const val DEFAULT_PORT = 8080

    /** `markers build <content> -o <output>` */
    fun buildArgs(contentDir: String, outputDir: String): List<String> =
        listOf("build", contentDir, "-o", outputDir)

    /** `markers graph <content> -o <output>` (output may be a dir) */
    fun graphArgs(contentDir: String, outputDir: String): List<String> =
        listOf("graph", contentDir, "-o", outputDir)

    /** `markers serve <content> -o <output> -p <port>` */
    fun serveArgs(contentDir: String, outputDir: String, port: Int): List<String> =
        listOf("serve", contentDir, "-o", outputDir, "-p", port.toString())

    /** `markers init <dir>` — scaffold a starter project. */
    fun initArgs(dir: String): List<String> = listOf("init", dir)

    /** `markers format -` — reads stdin, writes formatted Markdown to stdout. */
    fun formatArgs(): List<String> = listOf("format", "-")

    /** Resolves a configured dir against the project base path; absolute
     * configured paths pass through unchanged. */
    fun resolvePath(projectBase: String?, configured: String): String {
        val file = java.io.File(configured)
        if (file.isAbsolute || projectBase == null) return configured
        return java.io.File(projectBase, configured).absolutePath
    }
}
