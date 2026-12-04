package com.markers.idea

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class MarkersCliTest {
    @Test
    fun `buildArgs builds the markers build command line`() {
        assertEquals(
            listOf("build", "docs", "-o", "dist"),
            MarkersCli.buildArgs("docs", "dist"),
        )
    }

    @Test
    fun `graphArgs builds the markers graph command line`() {
        assertEquals(
            listOf("graph", "docs", "-o", "dist"),
            MarkersCli.graphArgs("docs", "dist"),
        )
    }

    @Test
    fun `serveArgs builds the markers serve command line`() {
        assertEquals(
            listOf("serve", "docs", "-o", "dist", "-p", "8080"),
            MarkersCli.serveArgs("docs", "dist", 8080),
        )
    }

    @Test
    fun `initArgs builds the markers init command line`() {
        assertEquals(listOf("init", "/project"), MarkersCli.initArgs("/project"))
    }

    @Test
    fun `formatArgs builds the markers format stdin command line`() {
        assertEquals(listOf("format", "-"), MarkersCli.formatArgs())
    }

    @Test
    fun `resolvePath joins relative dirs to the project base`() {
        val resolved = MarkersCli.resolvePath("/project", "docs")
        assertEquals(File("/project", "docs").absolutePath, resolved)
    }

    @Test
    fun `resolvePath passes absolute dirs through`() {
        assertEquals("/elsewhere/docs", MarkersCli.resolvePath("/project", "/elsewhere/docs"))
    }

    @Test
    fun `resolvePath falls back to the configured value without a base`() {
        assertEquals("docs", MarkersCli.resolvePath(null, "docs"))
        assertTrue(MarkersCli.resolvePath(null, "docs").isNotEmpty())
    }
}
