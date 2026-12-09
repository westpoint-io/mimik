# Changelog

## [1.3.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.2.0...desktop-v1.3.0) (2026-12-09)


### Features

* **capture:** say when the server sends no transcription scores ([#268](https://github.com/westpoint-io/mimik/issues/268)) ([066774a](https://github.com/westpoint-io/mimik/commit/066774abada97930bddfae0f0530843e99ac7432))
* **capture:** transcribe narration on your own server ([#223](https://github.com/westpoint-io/mimik/issues/223)) ([0ebe2c9](https://github.com/westpoint-io/mimik/commit/0ebe2c92dbb4605f84d34bbbcbb78ca129c76137))
* **desktop:** make linux an official platform rather than a beta ([#296](https://github.com/westpoint-io/mimik/issues/296)) ([41dd21b](https://github.com/westpoint-io/mimik/commit/41dd21b1d28b0ff43d8fa406dd8fde73c2b7f088))
* **editor:** let the guide's host be edited ([#174](https://github.com/westpoint-io/mimik/issues/174)) ([182fdde](https://github.com/westpoint-io/mimik/commit/182fdde4168e2b9cfcd27dc814af70ba498d5de6))
* **export:** speak the video voice-over on your own server ([#228](https://github.com/westpoint-io/mimik/issues/228)) ([a7771fc](https://github.com/westpoint-io/mimik/commit/a7771fcc8ab67fc8b37f5e653b9fe57b4533a6ab))
* **export:** test the voice-over voice from its settings ([#269](https://github.com/westpoint-io/mimik/issues/269)) ([50e2025](https://github.com/westpoint-io/mimik/commit/50e2025915b35be7b93e45934d07537ff287e335))
* **ui:** duplicate steps inside their own guide ([#264](https://github.com/westpoint-io/mimik/issues/264)) ([889e360](https://github.com/westpoint-io/mimik/commit/889e360b9fc8c4969b289feaf467c63b47e0cb16))
* **ui:** offer every desktop build in the onboarding letter ([#282](https://github.com/westpoint-io/mimik/issues/282)) ([25d8fc1](https://github.com/westpoint-io/mimik/commit/25d8fc1e31ed6d9da35e018759d6cd1093ae4727))


### Bug Fixes

* **capture:** find elements in Flatpak apps on Linux ([#248](https://github.com/westpoint-io/mimik/issues/248)) ([e9ca28d](https://github.com/westpoint-io/mimik/commit/e9ca28d637bfbdbaa68ad08e6cbacb5048f401d4))
* **capture:** keep an open menu whole in a Linux window capture ([#271](https://github.com/westpoint-io/mimik/issues/271)) ([4155a43](https://github.com/westpoint-io/mimik/commit/4155a43f26cdccfb25d5948bd4f6bdbef10473e2))
* **capture:** keep internal ids out of the AI step context ([#250](https://github.com/westpoint-io/mimik/issues/250)) ([f6e7d97](https://github.com/westpoint-io/mimik/commit/f6e7d97e0e9e915e6b222b74750f7bda5ac1d83b))
* **capture:** keep the Linux accessibility bus off Electron's main thread ([#277](https://github.com/westpoint-io/mimik/issues/277)) ([77a7fba](https://github.com/westpoint-io/mimik/commit/77a7fba187459dbfb1b427c211d005509283f78f))
* **capture:** name a dropdown on Linux, open or closed ([#253](https://github.com/westpoint-io/mimik/issues/253)) ([706e93f](https://github.com/westpoint-io/mimik/commit/706e93fa806b09d061d9046c7d1e9f0faf753bf1))
* **capture:** name a menu item clicked outside its window on Linux ([#272](https://github.com/westpoint-io/mimik/issues/272)) ([3913a27](https://github.com/westpoint-io/mimik/commit/3913a277f1374fb5b9c8039f6db35d80c96db2e8))
* **capture:** tell the AI a right-click is one ([#249](https://github.com/westpoint-io/mimik/issues/249)) ([cb57c6d](https://github.com/westpoint-io/mimik/commit/cb57c6d1c6695700141185c08781f924484534e2))
* **capture:** turn the Linux accessibility bus on only while recording ([#275](https://github.com/westpoint-io/mimik/issues/275)) ([322f9b3](https://github.com/westpoint-io/mimik/commit/322f9b37f3f631d48b0493bc916cdd87a98ae848))
* **capture:** wake accessible apps when a Linux recording starts ([#254](https://github.com/westpoint-io/mimik/issues/254)) ([7e4f5e4](https://github.com/westpoint-io/mimik/commit/7e4f5e46d1e89d22e26d35edd1781c7189d45fce))
* **ci:** check the stapled ticket before asking Gatekeeper on macOS ([#283](https://github.com/westpoint-io/mimik/issues/283)) ([f30b269](https://github.com/westpoint-io/mimik/commit/f30b2693cb20e7893f7885847cf4fafdd52eef21))
* correct what a review of recent releases found ([#273](https://github.com/westpoint-io/mimik/issues/273)) ([aa38ada](https://github.com/westpoint-io/mimik/commit/aa38ada7c90ee8177304b2aca95f898e55e8b861))
* **desktop:** keep the licence files out of the bundle's Contents directory ([#286](https://github.com/westpoint-io/mimik/issues/286)) ([5b95e79](https://github.com/westpoint-io/mimik/commit/5b95e791d4a56757eea17d8baa297159b5175099))
* **desktop:** ship only the target platform's native binaries ([#284](https://github.com/westpoint-io/mimik/issues/284)) ([8e9897c](https://github.com/westpoint-io/mimik/commit/8e9897cc08f14a816b38ce2841b5cacb23ea825e))
* **desktop:** ship the capture addon in the packaged app ([#276](https://github.com/westpoint-io/mimik/issues/276)) ([2bfd08e](https://github.com/westpoint-io/mimik/commit/2bfd08e155d244fc9e5e104a95cca250193d5f5c))
* **desktop:** stop Finish recording a step instead of ending the recording ([#292](https://github.com/westpoint-io/mimik/issues/292)) ([f683e6f](https://github.com/westpoint-io/mimik/commit/f683e6fe78e33919d6b9315c199b2326d33f871c))
* **ui:** draw step screenshots only when they come near the viewport ([#267](https://github.com/westpoint-io/mimik/issues/267)) ([3ec0a30](https://github.com/westpoint-io/mimik/commit/3ec0a307451f8b3d8bf06e1d27cc326857da7d7c))
* **ui:** keep click targets and annotations on the screenshot ([#266](https://github.com/westpoint-io/mimik/issues/266)) ([d029cc9](https://github.com/westpoint-io/mimik/commit/d029cc967f96f8d1c4011392478a7ca7167d6743))

## [1.2.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.1.0...desktop-v1.2.0) (2026-11-05)

### Features

* Linux beta on X11, as an AppImage, deb and rpm. On Wayland, starting a recording explains that it needs an X11 session
* On Linux, steps name the control you clicked and the keys you pressed, as on Windows and macOS
* Update progress in Settings and the tray, with a check a minute after launch and every four hours while Mimik runs
* Edit the AI prompts and add your own instructions for step descriptions and for the guide title and summary, from AI settings
* Send custom headers to your own AI server, set in Settings or onboarding and masked like the key
* Copy selected steps to another guide, or to a new one, from the selection bar
* Japanese, Korean and Traditional Chinese

## [1.1.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.0.0...desktop-v1.1.0) (2026-10-30)

### Features

* Dark mode, following the system or a choice in Settings
* Reorder steps from a contents panel instead of dragging cards
* Step numbers in video and GIF exports
* The default shortcuts are now Alt+Shift+1 to record, 2 to pause and 3 to capture, the same as the extension

### Bug Fixes

* Anthropic works again for step descriptions
* A guide gets a plain title when the AI takes too long to write one
* The video preview timer shows the total length instead of 0:00

## 1.0.0 (2026-10-26)

The first public release of Mimik Desktop, for Windows.

* Record a workflow in any app on your computer, not just the browser. Each click, key and typed field becomes a step with a screenshot and a description.
* Capture the window you click, the whole screen, or an area you draw, from a small card that stays out of the screenshots.
* Edit and export guides as in the extension: PDF, Word, Markdown, HTML, GIF, video, or a `.mimik` file someone else can import.
* AI descriptions and voice narration are optional and use your own key.
* Everything stays on your computer. No account, no telemetry.
* A signed installer that keeps itself up to date.
