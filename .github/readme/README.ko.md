<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="Mimik 마스코트" />

# Mimik

[English](../../README.md) · [Deutsch](./README.de.md) · [Español](./README.es.md) · [Français](./README.fr.md) · [日本語](./README.ja.md) · **한국어** · [Português (BR)](./README.pt-BR.md) · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

**브라우저에서든 데스크톱에서든, 어떤 작업이든 자동으로 기록해서 단계별 가이드로 만듭니다. 계정도, 클라우드도, 추적도 없습니다.**

녹화를 누르고 하던 일을 한 번 하면, 주석이 달린 스크린샷 가이드가 나옵니다. 말하면서 기록하고, 끝난 뒤 다듬고, 다시 재생하거나 내보내면 됩니다.

> **새 기능:** Mimik에 로컬에서 실행되는 선택적 **MCP 서버**가 추가되었습니다. AI 에이전트나 MCP 클라이언트를 내보낸 가이드에 연결하면 목록 조회, 검색, 읽기, 스크린샷 가져오기를 할 수 있습니다. 아래 [MCP 서버](#-mcp-서버-선택)와 [연결 가이드](../../apps/mcp-server/CONNECT.md)를 확인하세요.

<!-- SHIELD GROUP -->

[![License][license-shield]][license-link]
[![Manifest V3][mv3-shield]][mv3-link]
[![100% Local][local-shield]][local-link]
[![No Account][no-account-shield]][no-account-link]
[![Desktop][desktop-shield]][desktop-link]
<br/>
[![Stars][star-shield]][star-link]
[![Contributors][contributors-shield]][contributors-link]
![Last Commit][last-commit-shield]
[![Issues][issues-shield]][issues-link]

</div>

<details>
<summary><kbd>목차</kbd></summary>

#### TOC

- [📺 데모](#-데모)
- [👋 시작하기](#-시작하기)
- [✨ 기능](#-기능)
  - [🔒 스마트 블러](#-스마트-블러)
  - [🧠 AI 설명 (선택)](#-ai-설명-선택)
  - [▶️ 가이드 미 재생](#️-가이드-미-재생)
  - [🎙️ 음성 해설 (선택)](#️-음성-해설-선택)
  - [✏️ 가이드 편집기](#️-가이드-편집기)
  - [🔊 영상 내레이션 (선택)](#-영상-내레이션-선택)
  - [📤 여러 형식으로 내보내기](#-여러-형식으로-내보내기)
  - [📦 가이드 공유하기](#-가이드-공유하기)
  - [🧩 MCP 서버 (선택)](#-mcp-서버-선택)
- [🔐 개인정보와 저장](#-개인정보와-저장)
- [🤝 기여하기](#-기여하기)
- [📜 라이선스](#-라이선스)

<br/>

</details>

## 📺 데모

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 시작하기

Mimik은 반복되는 작업을 몇 초 만에 문서화된, 공유 가능한 가이드로 바꿉니다. 브라우저 확장은 탭을 기록하고, 데스크톱 앱은 화면에 떠 있는 어떤 프로그램이든 기록합니다. 둘 다 전부 내 컴퓨터에서 돌아갑니다. 백엔드도, 계정도, 텔레메트리도 없고, 아무것도 기기 밖으로 나가지 않습니다.

사내 도구를 문서로 남기든, 제품 튜토리얼을 쓰든, 동료를 온보딩하든, Mimik이 클릭과 키 입력과 페이지 이동을 전부 자동으로 잡아주니 작업 자체에만 집중하면 됩니다.

의미 있는 동작은 모두 하나의 단계가 됩니다. 버튼과 링크 클릭, 폼 입력, 단축키, 클립보드 동작, 드래그, 페이지 이동까지. 가까운 요소를 빠르게 연속으로 누르면 하나로 합쳐져 가이드가 지저분해지지 않고, 클릭은 페이지가 넘어가기 전에 가로채므로 SPA에서도 전체 새로고침에서도 놓치지 않습니다.

각 단계에는 클릭한 요소가 강조되고 확대된 스크린샷이 붙습니다. 손으로 자를 일도, 새로 익힐 주석 도구도 없습니다.

잠깐 기록에서 눈을 돌리고 싶다면, **일시정지**가 녹화를 끝내지 않고 기록만 멈추고 **재개**가 멈춘 지점부터 이어갑니다. 스마트 블러로 들어갈 때도 같은 방식으로 멈춥니다.

| 브라우저 | 버전 | 설치 |
| -------- | ---- | ---- |
| Chrome  | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge    | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| 데스크톱 | 다운로드 |
| -------- | -------- |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb`, `.AppImage` 또는 `.rpm`][desktop-link] |
| macOS   | [Apple silicon 또는 Intel용 `.dmg`][desktop-link] |

Linux 패키지는 x86_64용이고, 녹화에는 X11 세션이 필요합니다. Ubuntu 24.04 이상에서는 deb를 설치하세요. 그 환경에서 AppImage는 실행하자마자 종료됩니다.

스마트 블러와 가이드 미는 실제 웹 페이지가 있어야 해서 확장에서만 됩니다. 나머지는 양쪽 모두에서 동작합니다.

독일어, 영어, 스페인어, 프랑스어, 일본어, 한국어, 브라질 포르투갈어, 러시아어, 중국어 간체, 중국어 번체를 지원합니다. AI 설명의 언어는 따로 설정하므로, Mimik은 한국어로 쓰면서 설명은 영어로 뽑는 식으로 자유롭게 조합할 수 있습니다.

> \[!IMPORTANT]
>
> Mimik이 시간을 아껴줬다면 **⭐️ 저장소에 스타를** 눌러주세요. 다른 사람들이 찾는 데 도움이 됩니다!

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="GitHub에서 Mimik에 스타 주기" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ 기능

### 🔒 스마트 블러

> 확장 전용. 스마트 블러에는 실제 웹 페이지가 필요합니다.

스마트 블러는 녹화 중에 들어가는 모드이지 항상 켜져 있는 필터가 아닙니다. **스마트 블러**를 누르면 기록이 멈추고, Mimik이 페이지에서 민감한 데이터를 찾아 가립니다. 이메일, 전화번호, 주민번호에 해당하는 번호, 신용카드, IP 주소, MAC 주소까지. **완료**를 누르면 그 페이지의 스크린샷에서는 계속 가려진 상태로 남습니다. 각 항목은 따로따로 켜고 끌 수 있습니다.

직접 지정해서 가리고 싶다면, 수동 블러 선택기로 아무 DOM 요소나 고르면 그 요소가 나오는 모든 스크린샷에서 가려집니다.

<details>
<summary><strong>스마트 블러가 닿지 못하는 것</strong></summary>

<br/>

스마트 블러는 페이지 최상위 프레임의 텍스트 노드와 입력값을 훑습니다. 거기에는 구조적인 빈틈이 실제로 있습니다. GDPR 같은 목적으로 이걸 믿고 쓴다면, 깨끗해 보이는 스크린샷을 안전하다고 단정하지 말고 직접 확인하세요.

| 안 되는 것 | 이유 |
|-----------|------|
| iframe 안의 내용 | 통째로 건너뜁니다. 교차 출처 프레임은 페이지에서 접근할 수 없습니다 |
| Shadow DOM | 문서만 훑고 shadow root 안으로는 들어가지 않습니다 |
| `<canvas>`에 그려진 글자, 이미지 속 글자 | 텍스트가 아니라 픽셀입니다 |
| CSS `::before` / `::after` 내용 | 텍스트 노드가 아닙니다 |
| `<select>`와 `<option>`의 글자 | 검사 대상에서 제외됩니다 |
| `title`이나 `alt`처럼 속성에만 있는 값 | 텍스트 노드와 입력값만 검사합니다 |
| 최상위가 아닌 프레임 | 오버레이와 검사 모두 최상위 프레임에서만 돕니다 |
| 모드에 들어간 탭 이외의 탭 | 그 탭만 검사하며, 같은 앱의 다른 탭은 대상이 아닙니다 |
| **완료**를 누른 뒤에 나타난 글자 | 검사는 오버레이와 함께 끝나므로 SPA 재렌더, 목록의 다음 페이지, 페이지 이동은 가려지지 않습니다. 그 자리에서 블러에 다시 들어가세요 |

*되는* 쪽에서 알아둘 것이 둘 있습니다. SVG `<text>` 안에서 걸린 부분은 흐려지는 대신 렌더에서 아예 빠집니다. 가리개가 HTML 요소라 SVG가 그려주지 않기 때문입니다. 데이터가 새지는 않지만 흐려지는 게 아니라 사라집니다. 그리고 걸린 `<input>`이나 `<textarea>`는 일치한 부분만이 아니라 **필드 전체**가 가려집니다.

블러는 모드에 들어간 순간부터 적용됩니다. 그 전에 찍힌 스크린샷에는 소급 적용되지 않으니, 그 단계들은 편집기에서 지우세요.

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 AI 설명 (선택)

본인 API 키(OpenAI 또는 Anthropic)를 쓰면, Mimik이 규칙 기반의 `제출 클릭` 대신 *"변경사항을 저장하려면 **제출** 버튼을 클릭합니다"* 같은 읽기 좋은 단계 설명을 씁니다.

설명은 스크린샷이 아니라 가벼운 DOM 문맥(대략 50~100 토큰)에서 생성됩니다. 비전 모델보다 대략 15~30배 저렴합니다. 설명을 쓸 언어(영어, 스페인어, 포르투갈어, 프랑스어, 독일어, 중국어)도 고를 수 있습니다.

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ 가이드 미 재생

> 확장 전용. 가이드 미에는 실제 웹 페이지가 필요합니다.

어떤 가이드든 실제 페이지 위에서 그대로 재생할 수 있습니다. Mimik이 다음에 누를 요소를 밝혀주고, 진행 상황을 단계별로 따라가며, 조작에 맞춰 자동으로 넘어갑니다. 동료 온보딩에도, 혼자 절차를 따라가 볼 때도 좋습니다.

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ 음성 해설 (선택)

녹화하면서 작업을 소리 내어 설명하면 Mimik이 말한 내용을 단계 설명으로 바꿉니다. 오디오는
본인 키(OpenAI 또는 Groq)로 전사되어 해당하는 단계에 연결되므로, 한 번 말하면 단계마다 손으로
쓸 필요가 없습니다.

전사본은 단계에 들어간 부분만이 아니라 전부 남습니다. 가이드에서 **전사본**을 열면 말한 내용이
모두 보이고, 아무 단계에도 연결되지 않은 줄까지 확인할 수 있으며, 원하는 줄을 단계에 넣을 수
있습니다. 단계를 고쳐도 말한 원본이 없어지지는 않습니다. 단계 편집기에서 언제든 실제로 말한
내용으로 되돌릴 수 있습니다. 전사본은 기기에 남고, 내보낸 가이드에는 절대 들어가지 않으며,
가이드를 지우면 함께 지워집니다.

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ 가이드 편집기

다시 녹화하지 않고 나중에 가이드를 고칠 수 있습니다. 스크린샷을 자르고 주석을 달고 가리기,
단계를 그 자리에서 AI로 다시 쓰기, 단계 사이에 제목과 메모 넣기, 순서 바꾸기나 한꺼번에 지우기,
그리고 버전 기록으로 되돌리기까지 됩니다.

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 영상 내레이션 (선택)

내보내기 패널에서 켜면 영상 내보내기의 모든 단계를 읽어줍니다. 본인 OpenAI나 ElevenLabs 키를
씁니다. AI 설명용으로 이미 OpenAI 키를 넣어뒀다면 Mimik이 그대로 재사용합니다(자체 서버를
가리키는 키는 예외로, 거기 남습니다). 따로 가입할 것은 없습니다. 내레이션이 붙은 단계는 음성이
끝날 때까지 화면에 머물러 잘리지 않고, 클립은 로컬에 캐시되므로 같은 가이드를 다시 내보내도
비용이 들지 않습니다.

기본값은 꺼짐입니다. 키를 가지고 있다고 내레이션이 켜지는 일은 없고, 켜는 것은 사용자입니다.

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 여러 형식으로 내보내기

작업 방식에 맞는 형식으로 가이드를 공유하세요.

- **영상**: 내레이션이 들어간 워크스루. mp4/H.264이며 커서가 각 대상으로 움직입니다. OpenAI나
  ElevenLabs 음성으로 모든 단계를 읽어줄 수도 있고, 그러면 Section 508 기준에서도 쓸 수 있습니다
- **GIF**: 채팅 스레드나 이슈 댓글에 붙일 짧은 반복 클립
- **PDF**: 인쇄용. A4 세로에 페이지 나눔은 자동
- **DOCX**: Word에서 열어 계속 편집
- **HTML**: 그 자체로 완결되고 어디든 공유 가능하며 이미지는 base64로 포함
- **Markdown**: Notion, GitHub, 사내 문서, 위키에 붙여넣기
- **Mimik 파일**: 다시 불러올 수 있는 유일한 형식. 아래 [가이드 공유하기](#-가이드-공유하기) 참고

모든 내보내기는 클라이언트에서 만들어집니다. 서버를 거치는 것은 없습니다.

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📦 가이드 공유하기

가이드를 **`.mimik` 파일**로 내보내면 상대방이 자기 Mimik으로 불러올 수 있습니다. 단계도
스크린샷도 그대로이고, 편집도 가이드 미 재생도 됩니다. 그냥 zip이라 매니페스트와 스크린샷,
그리고 `README.md`가 들어 있어서 Mimik이 없는 사람에게도 문서로 읽힙니다.

파일로 오가므로 공유 방법은 다른 파일과 다르지 않습니다. 메일로 보내도, Slack에 올려도,
저장소에 커밋해도 됩니다. 계정도 서버도 끼지 않습니다.

가이드에는 보낼 생각이 없던 것까지 담길 수 있어서, 내보내기가 무엇을 내보낼지 정합니다.

- **가린 영역은 파일을 쓰기 전에 픽셀에 새겨지므로**, 받는 쪽에서 되돌릴 방법이 없습니다.
- **필드에 입력한 글자는 제거됩니다.** 저장된 값뿐 아니라 단계 본문, 제목, 링크에서도 빠집니다.
- **링크는 기본적으로 페이지 주소까지만 남기고** 세션 토큰이 실린 쿼리 문자열은 떨어뜨립니다.

스크린샷에는 찍을 당시 화면에 있던 것이 그대로 남습니다. 카메라에 잡힌 민감한 것은 블러 도구로
가리세요.

불러오려면 대시보드를 열고 **가져오기**를 누르거나, `.mimik` 파일을 라이브러리에 끌어다
놓으세요. 무엇이 추가되기 전에 보낸 쪽이 무엇을 지웠는지 보여줍니다.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧩 MCP 서버 (선택)

[`apps/mcp-server`](../../apps/mcp-server/README.md)의 독립 실행형 MCP 서버는 내보낸 `.mimik` 파일을 로컬 stdio를 통해 AI 클라이언트(Claude Desktop, Cursor 등)에 노출합니다. 어시스턴트는 가이드를 나열하고 검색하고, 가이드나 단계를 전체로 읽고, 단계 스크린샷을 가져올 수 있습니다. 읽기 전용이며 입력한 값은 절대 포함되지 않습니다. 내보낸 가이드가 있는 폴더를 지정하고 내 문서에 대해 질문해 보세요. 클라이언트별 설정(Claude Desktop, Claude Code, Cursor, VS Code, Windsurf 또는 자체 에이전트 코드)과 바로 복사할 수 있는 구성 예시는 [연결 가이드](../../apps/mcp-server/CONNECT.md)를 참고하세요.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 개인정보와 저장

가이드와 단계와 스크린샷은 내 기기에 있습니다. 백엔드도, 계정도, 텔레메트리도 없습니다. API 키는(가져왔다면) 내 컴퓨터를 벗어나지 않고, 로컬에 저장되어 고른 제공자를 직접 호출하는 데만 쓰입니다.

가이드를 공유하기 전에 개인정보를 가린다면, 먼저 [스마트 블러가 닿지 못하는 것](#-스마트-블러)을 읽어보세요. iframe, Shadow DOM, 이미지에 그려진 글자에는 닿지 못합니다.

내 컴퓨터를 벗어나는 것은 두 가지이고, 둘 다 [개인정보 처리방침](https://mimik.westpoint.io/privacy/)에 적어뒀습니다. 사이트 아이콘은 Google의 favicon 서비스에서 가져오므로 해당 사이트의 도메인이 전송됩니다. 그리고 선택 기능인 AI, 음성 해설, 영상 내레이션은 설정한 제공자에게 텍스트나 오디오를 보냅니다. 영상 내레이션이 각 단계의 글을 보내는 시점은 내보낼 때이고, 켜뒀을 때뿐입니다.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 기여하기

어떤 형태의 기여든 환영합니다. 버그 신고, 기능 제안, PR, 그리고 번역까지.

개발 환경 설정, 프로젝트 구조, 기여자 가이드는 [CONTRIBUTING.md](../../CONTRIBUTING.md)를 보세요.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 라이선스

MIT © [Westpoint](https://github.com/westpoint-io). 자세한 내용은 [LICENSE](../../LICENSE)를 보세요.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

<!-- LINK GROUP -->

[back-to-top]: https://img.shields.io/badge/-BACK_TO_TOP-1E1B4B?style=flat-square

[license-shield]: https://img.shields.io/badge/license-MIT-4F46E5?style=flat-square&labelColor=1E1B4B
[license-link]: ../../LICENSE

[mv3-shield]: https://img.shields.io/badge/manifest-v3-3730A3?style=flat-square&labelColor=1E1B4B
[mv3-link]: https://developer.chrome.com/docs/extensions/mv3/intro/

[local-shield]: https://img.shields.io/badge/storage-100%25%20local-4F46E5?style=flat-square&labelColor=1E1B4B
[local-link]: #-개인정보와-저장

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-개인정보와-저장

[star-shield]: https://img.shields.io/github/stars/westpoint-io/mimik?style=flat-square&label=stars&color=4F46E5&labelColor=1E1B4B
[star-link]: https://github.com/westpoint-io/mimik/stargazers

[contributors-shield]: https://img.shields.io/github/contributors/westpoint-io/mimik?style=flat-square&labelColor=1E1B4B
[contributors-link]: https://github.com/westpoint-io/mimik/graphs/contributors

[last-commit-shield]: https://img.shields.io/github/last-commit/westpoint-io/mimik?style=flat-square&label=commit&labelColor=1E1B4B

[issues-shield]: https://img.shields.io/github/issues/westpoint-io/mimik?style=flat-square&labelColor=1E1B4B
[issues-link]: https://github.com/westpoint-io/mimik/issues

[desktop-shield]: https://img.shields.io/github/v/release/westpoint-io/mimik?filter=desktop-v*&style=flat-square&label=desktop&color=4F46E5&labelColor=1E1B4B
[desktop-link]: https://github.com/westpoint-io/mimik/releases/latest

[chrome-version-shield]: https://img.shields.io/chrome-web-store/v/jmfohdaflahliammccpiadmkcibohgha?label=Chrome%20Version&style=flat-square&logo=googlechrome&logoColor=C7D2FE&color=4F46E5&labelColor=1E1B4B
[chrome-link]: https://chromewebstore.google.com/detail/mimik/jmfohdaflahliammccpiadmkcibohgha
[firefox-version-shield]: https://img.shields.io/amo/v/mimik?label=Firefox%20Version&style=flat-square&logo=firefoxbrowser&logoColor=C7D2FE&color=4F46E5&labelColor=1E1B4B
[firefox-link]: https://addons.mozilla.org/en-US/firefox/addon/mimik/
[edge-version-shield]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhgjemhfoffebbollleajkpefblppleai&query=%24.version&label=Edge%20Version&style=flat-square&logo=microsoftedge&logoColor=C7D2FE&color=4F46E5&labelColor=1E1B4B
[edge-link]: https://microsoftedge.microsoft.com/addons/detail/hgjemhfoffebbollleajkpefblppleai
