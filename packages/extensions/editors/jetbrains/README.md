# markers — JetBrains plugin

JetBrains (IntelliJ Platform) plugin: **markers → Build/Graph/Serve/Init**,
shelling out to the [`markers`](../../../README.md) CLI — modeled on
`api/packages/extensions/editors/jetbrains`.

## Layout

- `src/main/kotlin/com/markers/idea/MarkersCli.kt` — pure helpers (argument
  builders, `resolvePath`). IDE-free so `MarkersCliTest` covers it.
- `src/main/kotlin/com/markers/idea/actions/MarkersActions.kt` — notifications,
  `runCli` (ProcessBuilder off the EDT), and the four actions. `ServeSite`
  spawns `markers serve` detached and opens `http://localhost:<port>`.
- `MarkersSettings*.kt` — CLI path, content/output dirs and serve port
  persisted to `markers.xml` (Settings → Tools → markers).
- `plugin.xml` — `io.github.hieudoanm.markers.idea`; `ToolsMenu` popup group
  `markers`.

## Commands

```bash
./gradlew runIde        # sandbox IDE with the plugin installed
./gradlew buildPlugin   # → build/distributions/markers-jetbrains-<version>.zip
./gradlew test          # JUnit4 tests
./gradlew koverVerify   # 80% line/branch gate on non-excluded classes
```

## Conventions

- The plugin requires the `markers` CLI on PATH (or the configured path); it
  does not embed `markers-build`. Dirs resolve against the project base path
  unless configured absolute.
- Kover excludes `com.markers.idea.MarkersSettings*` and
  `com.markers.idea.actions.*` (IDE-bound); keep new pure logic in
  `MarkersCli.kt` or another IDE-free class with tests to stay above the 80%
  gate.
- Gradle wrapper is committed; CI caches `~/.gradle` keyed on
  `**/*.gradle*` + wrapper properties.

## Validation

`./gradlew test koverVerify` must pass before packaging.
