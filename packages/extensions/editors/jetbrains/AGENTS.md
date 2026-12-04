# AGENTS.md — packages/extensions/editors/jetbrains

JetBrains (IntelliJ Platform) plugin: **markers → Build/Graph/Serve/Init/Format**.
Kotlin, shells out to the `markers` CLI — modeled on
`api/packages/extensions/editors/jetbrains`.

## Layout

- `src/main/kotlin/com/markers/idea/MarkersCli.kt` — pure helpers (argument
  builders for build/graph/serve/init, `resolvePath`). Keep it IDE-free so
  `MarkersCliTest` covers it.
- `src/main/kotlin/com/markers/idea/actions/MarkersActions.kt` —
  notifications, `runCli` (ProcessBuilder off the EDT), and the four
  actions. `ServeSiteAction` spawns detached and opens the browser.
- `MarkersSettings*.kt` — CLI path, content/output dirs and serve port
  persisted to `markers.xml` (Settings → Tools → markers).
- `plugin.xml` — `io.github.hieudoanm.markers.idea`; `ToolsMenu` popup
  group `markers`.

## Commands

```bash
./gradlew runIde        # sandbox IDE with the plugin installed
./gradlew buildPlugin   # → build/distributions/markers-jetbrains-<version>.zip
./gradlew test          # JUnit4 tests
./gradlew koverVerify   # 80% line/branch gate on non-excluded classes
```

## Conventions

- The plugin requires the `markers` CLI on PATH (or the configured path);
  it does not embed `markers-build`. Relative dirs resolve against the
  project base path; absolute configured paths pass through.
- Kover excludes `com.markers.idea.MarkersSettings*` and
  `com.markers.idea.actions.*` (IDE-bound); keep new pure logic in
  `MarkersCli.kt` or another IDE-free class with tests to stay above the
  80% gate.
- Gradle wrapper is committed; do not bump the IntelliJ Platform or Kotlin
  versions without checking the other repos' plugins.

## Validation

`./gradlew test koverVerify` must pass before packaging.
