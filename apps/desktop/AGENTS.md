# The desktop app

Electron. Main (`src/main`) owns the input hook, the screenshots, the overlay windows and the
network. The renderer (`src/renderer`) owns IndexedDB and writes guides through `@mimik/core`
exactly as the extension does. The preload exposes `window.mimik` with context isolation on.

## Main-process rules

- The recording lifecycle is core's capture machine (`IDLE`, `ARMED`, `RECORDING`, `PAUSED`), run by
  one actor in main. The overlay sends it events and renders its windows from its state. Never keep
  a second copy of "is it recording" anywhere. Redrawing the area mid-recording is `PAUSED` with
  reason `area`.
- Main bundles `@mimik/core` (it is excluded from `build.externalizeDeps`), so value imports from
  core work there. Every other dependency stays external.
- `@mimik/capture-native` stays external, and electron-builder cannot take it from `node_modules`,
  because pnpm links a workspace package as a symlink to a path outside `apps/desktop` and the
  packer refuses those. `beforePack` stages the addon into `apps/desktop/staging/addon` and a
  `files` entry maps that to `node_modules/@mimik/capture-native`, then `asarUnpack` unpacks the
  `.node`, which cannot be loaded from inside an asar. Build the addon before packaging or the
  hook fails. Without all three the app installs with no addon and every element lookup on Linux
  returns null.
- `afterPack` is `scripts/after-pack.cjs`, which prunes foreign binaries and then flips the Electron
  fuses (`scripts/flip-fuses.cjs`): no run-as-node, no `NODE_OPTIONS` and no `--inspect`. Pack with
  `MIMIK_INSPECTABLE=1` to keep the inspector.
- Several dependencies ship prebuilt binaries for every platform at once (`uiohook-napi` carries
  seven, `get-windows` carries both Mac architectures), and `asarUnpack` lifts them all out of the
  asar where Gatekeeper can see them. macOS walks every code item in a bundle and rejects the whole
  app when it meets one it cannot evaluate, so a Windows DLL or an arm64 binary inside an Intel
  build makes a correctly signed, notarised app refuse to open with "Apple could not verify Mimik is
  free of malware". `scripts/foreign-binaries.cjs` classifies by Mach-O, PE and ELF magic rather
  than by path, because upstream directory names lie: `uiohook-napi/prebuilds/linux-arm64` holds an
  x86-64 binary. Run it directly to check a packed app, which is what the macOS release does before
  it asks Gatekeeper.
- `out/main` stays flat (`chunkFileNames` is pinned), because main resolves `../renderer` and
  `../preload` from `__dirname`.
- Every AI and provider request goes through main (`mimik:ai:fetch`). A renderer `fetch` to a
  provider fails on CORS and looks like a rejected key.
- Screenshot bytes never cross IPC. Main writes a PNG under `userData/screenshots` and sends an id
  and a `mimik-screenshot://` URL.
- `ask()` from main to the renderer rejects when the handler throws. Never resolve with the error.
- Never unregister a global shortcut from inside its own handler, or Windows hangs. Rebinds are
  deferred with `setImmediate`.

## Capture

- A click is the press, not the release. The element lookup and the display grab both start in the
  `mousedown` handler, and the frame is chosen after the grab.
- A click frames the window under the pointer (`windowAt`). A typing step frames the window its
  field is in. A key step reads the focused window.
- Typing is an `InputSession`, finalized like the extension's. Its text is read from the focused field,
  and `typedTextFor` falls back to the keystroke buffer when the field has no value, spans lines or
  holds more than 200 characters.
- A failed screenshot still writes the step, without a picture. A failed lookup is `null`, never an
  error.
- A desktop step is an ordinary `Guide` / `Step` / `Screenshot`. There is no desktop step type, and
  consumers never branch on `elementMeta.source` (Guide Me's `isReplayable` is the one exception).

## Overlays

- `setContentProtection(true)` is applied after a window is shown, never at creation. On Linux,
  where it does nothing, `overlay.withHidden` hides the overlays around each grab.
- The card, boundary and area editor share one HTML file. Scope card rules under `body.controls`.
  `check:overlay` asserts the hint stays static.
- Anything hidden on the card uses `hidden`, which `body.controls [hidden]` forces to
  `display: none`.
- Icons come from `lucide` (vanilla) and the mascot from `mascot-shapes`. Never copy path data.

## macOS

- Accessibility and Screen Recording are checked through `whenPermitted` before every start. Never
  check them at launch.
- The microphone status comes from `systemPreferences`, because Electron grants the page's own
  permission silently.
- On a Mac, shortcuts are written with `⌃⌥⇧⌘` and no separator, through `shortcutLabel`.

## Checks

`check:storage`, `check:pipeline`, `check:overlay` and `check:capture` build the app and drive
real windows. Run them under `xvfb-run` on Linux. `check:pipeline` covers capture, cropping, every
exporter and the `.mimik` round trip. CI runs them on Linux (`desktop.yml`), and on Windows and
macOS (`desktop-windows.yml`, `desktop-macos.yml`) when desktop or shared code changes.

Only `desktop-windows-release.yml` and `desktop-macos-release.yml` sign, through
`electron-builder.signed.yml`. Every other build is unsigned, so the base config never gets signing
options. macOS signing needs a Developer ID certificate and a notarization key, both held in the
`desktop-production` environment; the certificate is issued for a year at a time and only the Apple
Account Holder can reissue it.

The macOS release gates on `spctl --assess`, not only on the signature. Signing, notarisation and
stapling can all pass on a bundle macOS still refuses, so a green `codesign` and a stapled ticket
prove nothing on their own. Keep that assessment a hard failure.

## Releasing

`release.yml` keeps a desktop release PR open against `main` beside the extension's. It works out
the next version from the `feat` and `fix` commits since the last `desktop-v` tag, skipping commits
that only touch `apps/extension`, and writes the changelog into `apps/desktop/CHANGELOG.md`.
Merging that PR tags `desktop-v<version>` and opens a draft release. The signed builds wait for
approval in the `desktop-production` environment, then the installers, their blockmaps and the
update feeds are attached and the release is published as Latest, because the updater reads those
feeds from whichever release holds that flag. The config is in `.github/release-please/`.

macOS ships with the release, because the `RELEASE_MACOS` repository variable is `true`. Unset it
and the release carries Windows and Linux only, with no disk image, zip or `latest-mac.yml`, and
the notes say nothing about macOS. It has to be a repository variable: the job is gated before it
reaches the `desktop-production` environment, so a variable scoped to that environment is
invisible and macOS stays out with the run still green.

macOS builds on two runners, one per architecture, so each writes its own `latest-mac.yml` listing
only its own files. The release job merges them into one feed, because the updater reads a single
manifest per platform and picks a file by looking for `arm64` in its name. An Intel build must
therefore never carry `arm64` in its filename.
