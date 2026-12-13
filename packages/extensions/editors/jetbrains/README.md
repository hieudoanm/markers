# open-md — JetBrains plugin

JetBrains (IntelliJ Platform) plugin: **open-md → Build/Graph/Serve/Init**,
shelling out to the [`open-md`](../../../README.md) CLI — modeled on
`api/packages/extensions/editors/jetbrains`.

## Layout

- `src/main/kotlin/com/openmd/idea/OpenMDCli.kt` — pure helpers (argument
  builders, `resolvePath`). IDE-free so `OpenMDCliTest` covers it.
- `src/main/kotlin/com/openmd/idea/actions/OpenMDActions.kt` — notifications,
  `runCli` (ProcessBuilder off the EDT), and the four actions. `ServeSite`
  spawns `open-md serve` detached and opens `http://localhost:<port>`.
- `OpenMDSettings*.kt` — CLI path, content/output dirs and serve port
  persisted to `openmd.xml` (Settings → Tools → open-md).
- `plugin.xml` — `io.github.hieudoanm.openmd.idea`; `ToolsMenu` popup group
  `open-md`.

## Commands

```bash
./gradlew runIde        # sandbox IDE with the plugin installed
./gradlew buildPlugin   # → build/distributions/open-md-jetbrains-<version>.zip
./gradlew test          # JUnit4 tests
./gradlew koverVerify   # 80% line/branch gate on non-excluded classes
```

## Conventions

- The plugin requires the `open-md` CLI on PATH (or the configured path); it
  does not embed `open-md-build`. Dirs resolve against the project base path
  unless configured absolute.
- Kover excludes `com.openmd.idea.OpenMDSettings*` and
  `com.openmd.idea.actions.*` (IDE-bound); keep new pure logic in
  `OpenMDCli.kt` or another IDE-free class with tests to stay above the 80%
  gate.
- Gradle wrapper is committed; CI caches `~/.gradle` keyed on
  `**/*.gradle*` + wrapper properties.

## Validation

`./gradlew test koverVerify` must pass before packaging.
