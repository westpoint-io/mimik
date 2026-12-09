# Changelog

## [1.7.0](https://github.com/westpoint-io/mimik/compare/v1.6.0...v1.7.0) (2026-12-09)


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

* **capture:** keep internal ids out of the AI step context ([#250](https://github.com/westpoint-io/mimik/issues/250)) ([f6e7d97](https://github.com/westpoint-io/mimik/commit/f6e7d97e0e9e915e6b222b74750f7bda5ac1d83b))
* **capture:** save each step with the address of the tab it happened in ([#279](https://github.com/westpoint-io/mimik/issues/279)) ([9d3fc2a](https://github.com/westpoint-io/mimik/commit/9d3fc2a26a946d9cef0527add99d5d21fd43971b))
* **capture:** tell the AI a right-click is one ([#249](https://github.com/westpoint-io/mimik/issues/249)) ([cb57c6d](https://github.com/westpoint-io/mimik/commit/cb57c6d1c6695700141185c08781f924484534e2))
* **ci:** check the stapled ticket before asking Gatekeeper on macOS ([#283](https://github.com/westpoint-io/mimik/issues/283)) ([f30b269](https://github.com/westpoint-io/mimik/commit/f30b2693cb20e7893f7885847cf4fafdd52eef21))
* correct what a review of recent releases found ([#273](https://github.com/westpoint-io/mimik/issues/273)) ([aa38ada](https://github.com/westpoint-io/mimik/commit/aa38ada7c90ee8177304b2aca95f898e55e8b861))
* **desktop:** keep the licence files out of the bundle's Contents directory ([#286](https://github.com/westpoint-io/mimik/issues/286)) ([5b95e79](https://github.com/westpoint-io/mimik/commit/5b95e791d4a56757eea17d8baa297159b5175099))
* **desktop:** ship only the target platform's native binaries ([#284](https://github.com/westpoint-io/mimik/issues/284)) ([8e9897c](https://github.com/westpoint-io/mimik/commit/8e9897cc08f14a816b38ce2841b5cacb23ea825e))
* **desktop:** ship the capture addon in the packaged app ([#276](https://github.com/westpoint-io/mimik/issues/276)) ([2bfd08e](https://github.com/westpoint-io/mimik/commit/2bfd08e155d244fc9e5e104a95cca250193d5f5c))
* **guideme:** wait for the user to type instead of filling the step ([#281](https://github.com/westpoint-io/mimik/issues/281)) ([cf5dc08](https://github.com/westpoint-io/mimik/commit/cf5dc0889bd337216fa8e1e564b7cd587eb03445))
* **ui:** draw step screenshots only when they come near the viewport ([#267](https://github.com/westpoint-io/mimik/issues/267)) ([3ec0a30](https://github.com/westpoint-io/mimik/commit/3ec0a307451f8b3d8bf06e1d27cc326857da7d7c))
* **ui:** keep click targets and annotations on the screenshot ([#266](https://github.com/westpoint-io/mimik/issues/266)) ([d029cc9](https://github.com/westpoint-io/mimik/commit/d029cc967f96f8d1c4011392478a7ca7167d6743))

## [1.6.0](https://github.com/westpoint-io/mimik/compare/v1.5.0...v1.6.0) (2026-11-05)

### Features

* A recording card that floats over the page at full width, as an alternative to the side panel, picked in onboarding or Settings
* Edit the AI prompts and add your own instructions for step descriptions and for the guide title and summary, from AI settings
* Send custom headers to your own AI server, set in Settings or onboarding and masked like the key
* Copy selected steps to another guide, or to a new one, from the selection bar
* Japanese, Korean and Traditional Chinese, with Traditional Chinese for Hong Kong and zh-Hant browsers

### Bug Fixes

* Typing into a field with many attributes, such as the Google or Bing search box, no longer freezes the tab
* Short typed values are redacted from shared guides inside 「」, 『』, “” and «» quotes too

## [1.5.0](https://github.com/westpoint-io/mimik/compare/v1.4.1...v1.5.0) (2026-10-30)

### Features

* Keyboard shortcuts to start or stop recording, pause and capture a step now: Alt+Shift+1, 2 and 3, listed in Settings
* Dark mode, following the system or a choice in Settings
* Reorder steps from a contents panel instead of dragging cards
* Step numbers in video and GIF exports

### Bug Fixes

* Clicking some pages while recording no longer freezes them
* Choosing an item in a menu or dropdown that closes on mouse release records a step
* A click is named after the control it hit, and clicking a field names it
* Anthropic works again for step descriptions
* A guide gets a plain title when the AI takes too long to write one
* Guide Me finds a recorded link again when it holds more text or its address changed
* Menus in Firefox stay open instead of closing straight away
* The onboarding blur preview follows every smart blur switch, including SSN, IP and MAC
* The video preview timer shows the total length instead of 0:00

## [1.4.1](https://github.com/westpoint-io/mimik/compare/v1.4.0...v1.4.1) (2026-10-27)


### Bug Fixes

* **i18n:** fit the russian store description in 132 characters ([#196](https://github.com/westpoint-io/mimik/issues/196)) ([890b6dc](https://github.com/westpoint-io/mimik/commit/890b6dc5a966833562ce24bf7012b4d9dc6b7557))

## [1.4.0](https://github.com/westpoint-io/mimik/compare/v1.3.0...v1.4.0) (2026-10-26)


### Features

* Russian interface, with step descriptions written in Russian
* A redesigned onboarding, and existing users see the thank-you letter once
* You choose whether AI writes step descriptions, guide titles or both
* Settings to record keyboard shortcuts and what you type, both off by default
* Typing steps name the field you typed in
* A recording can be discarded instead of finished
* More kinds of steps are captured
* The dashboard moves to a sidebar, and the library and its thumbnails fill the page
* Search opens near the top and lists your recent guides
* The options page shows one section at a time and has an About section and a GitHub card
* Narration and voice-over settings sit under AI, with a live microphone meter
* API key checks show as pills inside the field, and a provider with no key is flagged
* The version appears beside Settings, and the top bar fits narrow windows

### Bug Fixes

* Nothing is sent to the AI provider for steps when AI is off for steps
* Page overlays no longer build HTML from strings, and the blur picker button is translated
* Typing, key and colour settings apply to a recording that is already running
* Shortcut steps are named with the held keys, as Ctrl+K
* A click made just before pausing or finishing is kept
* A new step is numbered from the steps that exist, so deleting one leaves no gap
* Exports get their own brand colour, separate from the click highlight
* Russian has its own date format, AI instructions and prompt examples
* Mimik never injects into the Chrome Web Store
* The dashboard's Start capture button starts a new capture
* A narration that hears nothing ends with a calm note, and narration turns off when the microphone is refused
* Naming and merging steps wait for narration to finish
* Security updates for fflate, the AI SDK and DOMPurify

## [1.3.0](https://github.com/westpoint-io/mimik/compare/v1.2.0...v1.3.0) (2026-09-29)


* Guides can be exported as a `.mimik` file and imported into someone else's Mimik
* Blurred areas are erased from a shared guide's images, and text you typed is stripped from it
* Video exports can be narrated with an OpenAI or ElevenLabs voice
* Narration keeps its full transcript, and a step can get back what you said after you edit it
* The transcript can be deleted on its own, and never leaves your browser
* Guides can be duplicated
* Recording can be paused and resumed
* Speech while recording is paused no longer lands on the next step
* Pages that load during blur mode no longer start capturing on their own
* Checkboxes and radio buttons are captured in the state you clicked them into
* Dropdown options built from ARIA roles are captured as clicks
* Typing descriptions follow the interface language
* Guide titles stay on one line
* Without an AI key, the guide title appears as soon as recording stops
* Blurs cover text to their edges
* The video player in the export preview has its own controls, with play, mute and fullscreen

## [1.2.0](https://github.com/westpoint-io/mimik/compare/v1.1.1...v1.2.0) (2026-09-17)


* Added DeepSeek and OpenRouter as AI providers
* Any AI provider can now point at your own OpenAI-compatible server
* API keys are stored per provider instead of one key shared across all of them
* Checking an API key lists the models that provider offers, and says when the key has no credits left
* An API key can be revealed in settings, so a wrong one can be fixed without retyping it
* A step description that fails now says why, instead of silently retrying
* Each step shows where its description came from
* Guides can be exported as an animated GIF
* Simplified Chinese interface
* PDF export draws non-Latin text with the system fonts, so Chinese, Japanese and Korean characters are no longer clipped
* Typed passwords no longer reach the guide
* Values of blurred fields no longer reach the guide
* Smart Blur matches UK phone numbers, and no longer mistakes reference numbers for them
* A blurred field reveals on click instead of on hover
* Guide Me waits for a real change on input steps that have no saved value
* Settings controls share one height and one text size

## [1.1.1](https://github.com/westpoint-io/mimik/releases/tag/v1.1.1) (2026-08-25)


* Mimik now tells you when it has updated itself, with a link to what changed
