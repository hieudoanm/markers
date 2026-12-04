import org.jetbrains.intellij.platform.gradle.IntelliJPlatformType

plugins {
    kotlin("jvm") version "2.5.0"
    id("org.jetbrains.intellij.platform") version "2.20.1"
    id("org.jetbrains.kotlinx.kover") version "0.9.11"
}

group = "io.github.hieudoanm.markers.idea"
version = "0.0.1"

repositories {
    mavenCentral()
    intellijPlatform {
        defaultRepositories()
    }
}

kotlin {
    jvmToolchain(21)
}

dependencies {
    intellijPlatform {
        create(IntelliJPlatformType.IntellijIdeaCommunity, "2024.3")
    }
    testImplementation("junit:junit:4.13.2")
}

tasks.test {
    useJUnit()
}

// Coverage is gated on the pure-Kotlin helpers (argument building, path
// resolution, file detection); the IDE-bound settings/actions classes
// require the IDE test framework and are excluded from the gate.
kover {
    reports {
        filters {
            excludes {
                classes(
                    "com.markers.idea.MarkersSettings*",
                    "com.markers.idea.actions.*",
                )
            }
        }
        verify {
            rule {
                minBound(80, coverageUnits = kotlinx.kover.gradle.plugin.dsl.CoverageUnit.LINE)
                minBound(80, coverageUnits = kotlinx.kover.gradle.plugin.dsl.CoverageUnit.BRANCH)
            }
        }
    }
}

intellijPlatform {
    pluginConfiguration {
        id = "io.github.hieudoanm.markers.idea"
        name = "markers — Static Site Generator"
        version = "0.0.1"
        description = """
            Build, graph and serve Markdown sites with the `markers` CLI:
            `markers build`, `markers graph`, `markers serve`, `markers init`.
            Content/output directories and the CLI path are configurable in
            Settings → Tools → markers.
        """.trimIndent()
        vendor {
            name = "hieudoanm"
        }
    }
}
