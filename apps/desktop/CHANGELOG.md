# Changelog

## [1.4.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.3.0...desktop-v1.4.0) (2026-12-15)


### Features

* **export:** draw pdf symbols with an embedded font instead of rasterising ([#308](https://github.com/westpoint-io/mimik/issues/308)) ([651cb72](https://github.com/westpoint-io/mimik/commit/651cb7261ecb938313321ab36fc43c6937395042))
* **ui:** reach the dashboard and pick a capture tab from the side panel ([#305](https://github.com/westpoint-io/mimik/issues/305)) ([a7a3d04](https://github.com/westpoint-io/mimik/commit/a7a3d04da9061d24de99a3455291867a32a28d5d))


### Bug Fixes

* **desktop:** correct the problems macOS QA found ([#306](https://github.com/westpoint-io/mimik/issues/306)) ([a890f44](https://github.com/westpoint-io/mimik/commit/a890f443641316c05de7752945ae17ca4357907c))

## [1.3.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.2.0...desktop-v1.3.0) (2026-12-09)

### Features

* Linux is no longer a beta, on X11 as an AppImage, deb and rpm. On Wayland, starting a recording explains that it needs an X11 session
* Edit the host a guide's steps point at, from the editor
* Duplicate a step inside its own guide
* Transcribe narration on your own server, with a message when the server returns no confidence scores
* Speak the video voice-over on your own server, and test the voice from its settings

### Bug Fixes

* Finish ends the recording instead of recording one more step
* On Linux, steps name a dropdown whether it is open or closed, a menu item clicked outside its window, and elements inside Flatpak apps
* On Linux, an open menu stays whole in a window capture
* On Linux, the accessibility bus runs off Electron's main thread and only while recording, with accessible apps woken as a recording starts
* Recording works on a fresh install, now that the packaged app ships the capture addon
* Pressing a draggable element no longer cancels the press, and native drag works again
* A replayed click the page ignores for 800 milliseconds flags its step, as does one that changes nothing on the page
* Video and GIF number steps from the whole guide when a step has no screenshot, as the PDF does
* Internal ids stay out of the step context sent to the AI
* The AI is told when a click was a right-click
* Step screenshots are drawn only as they come near the viewport
* Click targets and annotations stay on the screenshot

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
