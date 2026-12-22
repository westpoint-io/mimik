# Changelog

## [1.5.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.4.0...desktop-v1.5.0) (2026-12-22)


### Features

* **ui:** offer the macOS download in the welcome letter ([#324](https://github.com/westpoint-io/mimik/issues/324)) ([6ebc597](https://github.com/westpoint-io/mimik/commit/6ebc597b580968fdb81b288876aec2f8936dae5e))

## [1.4.0](https://github.com/westpoint-io/mimik/compare/desktop-v1.3.0...desktop-v1.4.0) (2026-12-15)

### Features

* PDF exports keep their symbols sharp at any zoom

### Bug Fixes

* The recording shortcuts no longer write themselves into the guide as typed text, and neither does anything typed while paused
* New guides record with the Automatic click zoom instead of 1x
* The menu bar icon offers Finish recording
* A typing step closed by a shortcut keeps what was typed in the field
* An imported guide keeps the app it was recorded in
* Sidebar guide counts stay current outside the library
* Guide cards and the video preview count steps only
* The video preview estimates its length from the steps it renders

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
