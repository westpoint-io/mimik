<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="Mimik 吉祥物" />

# Mimik

[English](../../README.md) · [Deutsch](./README.de.md) · [Español](./README.es.md) · [Français](./README.fr.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md) · [Português (BR)](./README.pt-BR.md) · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · **繁體中文**

**自動擷取任何工作流程，無論在瀏覽器裡還是在桌面上，並產生分步指南。無需帳號，沒有雲端，也不做追蹤。**

按下錄製，把事情做一次，就能得到一份帶註解螢幕截圖的完整指南。邊做邊講，事後再編輯，然後重播或匯出。

> **新功能:** Mimik 現已附帶一個選用的本機 **MCP 伺服器**：將你的 AI 智能體或 MCP 用戶端連接到匯出的指南，即可列出、搜尋、閱讀這些指南並取得步驟截圖。詳見下方 [MCP 伺服器](#-mcp-伺服器選用) 及 [連線指南](../../apps/mcp-server/CONNECT.md)。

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
<summary><kbd>目錄</kbd></summary>

#### TOC

- [📺 示範](#-示範)
- [👋 開始使用](#-開始使用)
- [✨ 功能](#-功能)
  - [🔒 智慧模糊](#-智慧模糊)
  - [🧠 AI 描述（選用）](#-ai-描述選用)
  - [▶️ 引導我重播](#️-引導我重播)
  - [🎙️ 語音講解（選用）](#️-語音講解選用)
  - [✏️ 指南編輯器](#️-指南編輯器)
  - [🔊 影片配音（選用）](#-影片配音選用)
  - [📤 多格式匯出](#-多格式匯出)
  - [📦 分享指南](#-分享指南)
  - [🧩 MCP 伺服器（選用）](#-mcp-伺服器選用)
- [🔐 隱私與儲存](#-隱私與儲存)
- [🤝 參與貢獻](#-參與貢獻)
- [📜 授權](#-授權)

<br/>

</details>

## 📺 示範

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 開始使用

Mimik 能在幾秒內把任何重複的工作變成一份有憑有據、可以分享的指南。瀏覽器擴充功能錄製分頁，桌面應用程式錄製螢幕上的任何程式。兩者都完全在你自己的機器上執行。沒有後端、沒有帳號、沒有遙測，任何東西都不會離開你的裝置。

無論你是要整理內部工具的文件、撰寫產品教學，還是帶新同事上手，Mimik 都會自動記下每一次點擊、每一段輸入和每一次換頁，你只要專心做事就好。

每個有意義的動作都會變成一個步驟：點擊按鈕與連結、填寫表單、鍵盤快速鍵、剪貼簿操作、拖曳，以及頁面切換。對相鄰元素的連續快速點擊會被合併，指南才不會雜亂；點擊會在頁面離開前就被接住，所以不管是 SPA 還是整頁重新載入都不會漏掉。

每個步驟都有一張螢幕截圖，點到的元素會被標示並放大。不用手動裁切，也不必學一套註解工具。

想讓錄製暫時別看？**暫停**會停下擷取但不結束錄製，**繼續**則從你停下的地方接回去。進入智慧模糊時也是同樣的暫停方式。

| 瀏覽器 | 版本 | 安裝 |
| ------ | ---- | ---- |
| Chrome  | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge    | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| 桌面 | 下載 |
| ---- | ---- |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb`、`.AppImage` 或 `.rpm`][desktop-link] |
| macOS   | [適用於 Apple silicon 或 Intel 的 `.dmg`][desktop-link] |

Linux 安裝包僅支援 x86_64，錄製需要 X11 工作階段。在 Ubuntu 24.04 及以上版本請安裝 deb：AppImage 在那裡會在啟動時關閉。

智慧模糊和引導我需要一個實際的網頁，所以只有擴充功能支援。其餘功能兩邊都能用。

支援德語、英語、西班牙語、法語、日語、韓語、巴西葡萄牙語、俄語、簡體中文和繁體中文。AI 描述的語言可以另外設定，所以你可以用繁體中文操作 Mimik，同時產生英文指南，或任意組合。

> \[!IMPORTANT]
>
> **⭐️ 如果 Mimik 幫你省下時間，請給倉庫一顆 star。** 這能讓更多人找到它！

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="在 GitHub 上給 Mimik 一顆 star" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ 功能

### 🔒 智慧模糊

> 僅擴充功能支援。智慧模糊需要一個實際的網頁。

智慧模糊是你在錄製途中進入的模式，不是一直開著的濾鏡。點一下**智慧模糊**，擷取就會暫停，Mimik 會找出並遮住頁面上的敏感資料：電子郵件、電話號碼、社會安全號碼、信用卡號、IP 位址、MAC 位址。按下**完成**之後，這個頁面的螢幕截圖就會一直保持遮蔽。每個類別都可以單獨開關。

想遮自己指定的東西？手動模糊選取器讓你挑任何一個 DOM 元素，並在它出現的每一張螢幕截圖上遮住它。

<details>
<summary><strong>智慧模糊照顧不到的部分</strong></summary>

<br/>

智慧模糊掃描的是頁面最上層框架裡的文字節點和輸入值。這留下了真實的缺口，而且全都是結構性的。如果你要靠它來符合 GDPR 或類似規範，請實際檢查螢幕截圖，不要假設看起來乾淨就是安全：

| 照顧不到 | 原因 |
|----------|------|
| iframe 裡的內容 | 整個跳過；跨來源的框架從頁面端無法觸及 |
| Shadow DOM | 掃描只走過文件本身，不會進入 shadow root |
| 畫在 `<canvas>` 上的文字，以及圖片裡的文字 | 那是像素，不是文字 |
| CSS `::before` / `::after` 的內容 | 不是文字節點 |
| `<select>` 和 `<option>` 的文字 | 已排除在掃描之外 |
| 只存在屬性裡的值，例如 `title` 或 `alt` | 只掃描文字節點和輸入值 |
| 最上層以外的框架 | 覆蓋層和掃描都只在最上層框架執行 |
| 除了你進入模式那個分頁以外的分頁 | 只會掃描那一個分頁，同一個應用的第二個分頁不算 |
| 按下**完成**之後才出現的文字 | 掃描隨覆蓋層一起停止，所以 SPA 重新渲染、清單的下一頁或頁面切換都不會被遮住，請在那裡重新進入模糊 |

關於*有*照顧到的部分，有兩件事值得知道：SVG `<text>` 裡命中的內容會從渲染中移除而不是被模糊，因為遮罩是 HTML 元素，SVG 不會把它畫出來。資料不會外流，但它是消失而不是變模糊。另外，命中的 `<input>` 或 `<textarea>` 會**整個欄位**一起模糊，不只是命中的那一段。

模糊從你進入模式的那一刻起生效。在那之前已經拍下的螢幕截圖不會回頭補遮，請改在編輯器裡把那些步驟刪掉。

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 AI 描述（選用）

帶上你自己的 API 金鑰（OpenAI 或 Anthropic），Mimik 就會寫出像*「點擊 **送出** 按鈕以儲存變更」*這樣讀得順的步驟描述，而不是規則式的 `點擊送出`。

描述是從輕量的 DOM 情境（大約 50-100 個 token）產生的，不是從螢幕截圖。比視覺模型大約便宜 15-30 倍。你也可以自己挑描述要用的語言（英語、西班牙語、葡萄牙語、法語、德語、中文）。

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ 引導我重播

> 僅擴充功能支援。引導我需要一個實際的網頁。

在真實頁面上直接重播任何一份指南。Mimik 會標示下一個要點的元素，一步一步追蹤你的進度，並隨著你的操作自動往前。拿來帶同事上手，或自己走一遍流程都很合適。

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ 語音講解（選用）

錄製時把流程講出來，Mimik 會把你說的話變成步驟描述。音訊用你自己的金鑰（OpenAI 或 Groq）
轉成文字，並配到它所屬的步驟上，所以你講一次就好，不必每個步驟都手動打字。

逐字稿會完整保留，不只是被採用進步驟的那些段落。在指南上打開**逐字稿**就能看到你說過的全部內容，
包含沒有配到任何步驟的句子，而且可以把其中任何一句加進步驟。編輯步驟也永遠不會毀掉口述的原文，
步驟編輯器隨時都能把你真正說過的話放回去。逐字稿留在你的裝置上，絕不會成為匯出內容的一部分，
並且會隨指南一起刪除。

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ 指南編輯器

事後修指南，不用重錄。裁切、註解、塗銷任何一張螢幕截圖，就地用 AI 重寫某個步驟，在步驟之間
插入標題和備註，重新排序或批次刪除，還能透過版本歷史回溯。

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 影片配音（選用）

在匯出面板裡打開它，影片匯出的每個步驟都會被唸出來，用的是你自己的 OpenAI 或 ElevenLabs 金鑰。
如果你已經為 AI 描述設了 OpenAI 金鑰，Mimik 會沿用（除了指向自架伺服器的金鑰，那把金鑰會留在
原處），不必再去申請別的東西。有配音的步驟會留在畫面上直到語音唸完，所以不會被切掉；語音片段
會快取在本機，同一份指南重新匯出不會再產生費用。

預設是關閉的：手上有金鑰不會讓配音自己打開，要打開是你的決定。

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 多格式匯出

用最適合你工作方式的格式分享指南：

- **影片**：帶講解的操作走查，mp4/H.264，游標會移動到每個目標。也可以選擇用 OpenAI 或
  ElevenLabs 的語音把每個步驟唸出來，這同時讓匯出檔符合 Section 508 的使用需求
- **GIF**：給聊天討論或 issue 留言用的短迴圈片段
- **PDF**：可直接列印，A4 直式並自動分頁
- **DOCX**：在 Word 裡打開繼續編輯
- **HTML**：自成一檔，圖片以 base64 內嵌，到哪都能分享
- **Markdown**：貼進 Notion、GitHub、內部文件、wiki
- **Mimik 檔**：唯一能再匯入回來的格式，見下方[分享指南](#-分享指南)

所有匯出都在用戶端產生。完全不經過伺服器。

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📦 分享指南

把指南匯出成 **`.mimik` 檔**，別人就能匯入他們自己的 Mimik：同樣的步驟、同樣的螢幕截圖，
一樣能編輯，也一樣能用引導我重播。它就是一個普通的 zip：一份 manifest、那些螢幕截圖，
再加一個 `README.md`，所以就算對方沒有 Mimik，這個檔案也還讀得像一份文件。

它是以檔案的形式移動的，所以分享方式和其他任何檔案一樣：寄電子郵件、丟到 Slack、commit 進
倉庫都行。不牽涉帳號，也不牽涉伺服器。

因為一份指南可能裝了比你想寄出去更多的東西，匯出會決定什麼可以離開：

- **模糊的區域會在檔案寫出之前燒進像素裡**，收到的人沒有東西可以還原。
- **你在欄位裡輸入的文字會被移除**，不只是從儲存的值裡，步驟內文、標題和連結裡的也一併移除。
- **連結預設會被截到頁面位址**，帶著工作階段 token 的查詢字串會被丟掉。

螢幕截圖仍然會顯示拍攝當下畫面上的東西，被鏡頭拍進去的敏感內容請用模糊工具處理。

要匯入的話，打開儀表板點**匯入**，或把 `.mimik` 檔拖到你的指南庫上。在任何東西被加進來之前，
你會先看到寄送者移除了哪些內容。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧩 MCP 伺服器（選用）

[`apps/mcp-server`](../../apps/mcp-server/README.md) 中的獨立 MCP 伺服器透過本機 stdio 將你匯出的 `.mimik` 檔案提供給 AI 用戶端（Claude Desktop、Cursor 等）。你的助理可以列出和搜尋指南、完整閱讀某個指南或步驟，並取得步驟截圖——唯讀，且絕不包含你輸入過的值。將其指向存放匯出指南的資料夾，即可向你的文件提問。各用戶端的設定方法（Claude Desktop、Claude Code、Cursor、VS Code、Windsurf 或你自己的智能體程式碼）以及可直接複製的設定範例，請參閱 [連線指南](../../apps/mcp-server/CONNECT.md)。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 隱私與儲存

指南、步驟和螢幕截圖都放在你的裝置上。沒有後端、沒有帳號、沒有遙測。你的 API 金鑰（如果你帶了的話）絕不會離開你的機器，它們存在本機，只用來直接呼叫你選的服務供應商。

如果你要在分享指南前遮住個人資料，請先讀[智慧模糊照顧不到的部分](#-智慧模糊)：它碰不到 iframe、Shadow DOM，也碰不到畫進圖片裡的文字。

有兩件事確實會離開你的機器，兩者都寫在[隱私權政策](https://mimik.westpoint.io/privacy/)裡：網站圖示是從 Google 的 favicon 服務取得的，這會送出該網站的網域；而選用的 AI、語音講解和影片配音功能會把文字或音訊送給你設定的服務供應商。配音送出每個步驟的文字是在匯出的時候，而且只在你打開它的情況下。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 參與貢獻

各種形式的貢獻都歡迎：錯誤回報、功能建議、PR，還有翻譯。

開發環境設定、專案結構和貢獻者指引請見 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 授權

MIT © [Westpoint](https://github.com/westpoint-io)。詳情見 [LICENSE](../../LICENSE)。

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
[local-link]: #-隱私與儲存

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-隱私與儲存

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
