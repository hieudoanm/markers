# AGENTS.md — packages/extensions/editors/jetbrains

JetBrains (IntelliJ Platform) plugin: **open-md → Build/Graph/Serve/Init/Format**.
Kotlin, shells out to the `open-md` CLI — modeled on
`api/packages/extensions/editors/jetbrains`.

## Layout

- `src/main/kotlin/com/openmd/idea/OpenMDCli.kt` — pure helpers (argument
  builders for build/graph/serve/init, `resolvePath`). Keep it IDE-free so
  `OpenMDCliTest` covers it.
- `src/main/kotlin/com/openmd/idea/actions/OpenMDActions.kt` —
  notifications, `runCli` (ProcessBuilder off the EDT), and the four
  actions. `ServeSiteAction` spawns detached and opens the browser.
- `OpenMDSettings*.kt` — CLI path, content/output dirs and serve port
  persisted to `openmd.xml` (Settings → Tools → open-md).
- `plugin.xml` — `io.github.hieudoanm.openmd.idea`; `ToolsMenu` popup
  group `open-md`.

## Commands

```bash
./gradlew runIde        # sandbox IDE with the plugin installed
./gradlew buildPlugin   # → build/distributions/open-md-jetbrains-<version>.zip
./gradlew test          # JUnit4 tests
./gradlew koverVerify   # 80% line/branch gate on non-excluded classes
```

## Conventions

- The plugin requires the `open-md` CLI on PATH (or the configured path);
  it does not embed `open-md-build`. Relative dirs resolve against the
  project base path; absolute configured paths pass through.
- Kover excludes `com.openmd.idea.OpenMDSettings*` and
  `com.openmd.idea.actions.*` (IDE-bound); keep new pure logic in
  `OpenMDCli.kt` or another IDE-free class with tests to stay above the
  80% gate.
- Gradle wrapper is committed; do not bump the IntelliJ Platform or Kotlin
  versions without checking the other repos' plugins.

## Validation

`./gradlew test koverVerify` must pass before packaging.
