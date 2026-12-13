package com.openmd.idea

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class OpenMDCliTest {
    @Test
    fun `buildArgs builds the open-md build command line`() {
        assertEquals(
            listOf("build", "docs", "-o", "dist"),
            OpenMDCli.buildArgs("docs", "dist"),
        )
    }

    @Test
    fun `graphArgs builds the open-md graph command line`() {
        assertEquals(
            listOf("graph", "docs", "-o", "dist"),
            OpenMDCli.graphArgs("docs", "dist"),
        )
    }

    @Test
    fun `serveArgs builds the open-md serve command line`() {
        assertEquals(
            listOf("serve", "docs", "-o", "dist", "-p", "8080"),
            OpenMDCli.serveArgs("docs", "dist", 8080),
        )
    }

    @Test
    fun `initArgs builds the open-md init command line`() {
        assertEquals(listOf("init", "/project"), OpenMDCli.initArgs("/project"))
    }

    @Test
    fun `formatArgs builds the open-md format stdin command line`() {
        assertEquals(listOf("format", "-"), OpenMDCli.formatArgs())
    }

    @Test
    fun `resolvePath joins relative dirs to the project base`() {
        val resolved = OpenMDCli.resolvePath("/project", "docs")
        assertEquals(File("/project", "docs").absolutePath, resolved)
    }

    @Test
    fun `resolvePath passes absolute dirs through`() {
        assertEquals("/elsewhere/docs", OpenMDCli.resolvePath("/project", "/elsewhere/docs"))
    }

    @Test
    fun `resolvePath falls back to the configured value without a base`() {
        assertEquals("docs", OpenMDCli.resolvePath(null, "docs"))
        assertTrue(OpenMDCli.resolvePath(null, "docs").isNotEmpty())
    }
}
