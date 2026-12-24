<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="Mimik のマスコット" />

# Mimik

[English](../../README.md) · [Deutsch](./README.de.md) · [Español](./README.es.md) · [Français](./README.fr.md) · **日本語** · [한국어](./README.ko.md) · [Português (BR)](./README.pt-BR.md) · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

**ブラウザでもデスクトップでも、どんな作業も自動で記録して手順書にします。アカウント不要、クラウドなし、追跡なし。**

録画を押して、いつもの作業を一度やるだけ。注釈つきスクリーンショットの手順書ができます。話しながら記録して、あとから編集し、再生もエクスポートもできます。

> **新機能:** Mimik に、ローカルで動作する任意の **MCP サーバー** が追加されました。AI エージェントや MCP クライアントをエクスポートした手順書に接続し、一覧表示、検索、閲覧、スクリーンショット取得を行えます。以下の [MCP サーバー](#-mcp-サーバー任意) と [接続ガイド](../../apps/mcp-server/CONNECT.md) をご覧ください。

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
<summary><kbd>目次</kbd></summary>

#### TOC

- [📺 デモ](#-デモ)
- [👋 はじめに](#-はじめに)
- [✨ 機能](#-機能)
  - [🔒 スマートぼかし](#-スマートぼかし)
  - [🧠 AI による説明文（任意）](#-ai-による説明文任意)
  - [▶️ ガイドミー再生](#️-ガイドミー再生)
  - [🎙️ 音声ナレーション（任意）](#️-音声ナレーション任意)
  - [✏️ 手順書エディタ](#️-手順書エディタ)
  - [🔊 動画のナレーション（任意）](#-動画のナレーション任意)
  - [📤 複数形式でのエクスポート](#-複数形式でのエクスポート)
  - [📦 手順書を共有する](#-手順書を共有する)
  - [🧩 MCP サーバー（任意）](#-mcp-サーバー任意)
- [🔐 プライバシーと保存](#-プライバシーと保存)
- [🤝 コントリビュート](#-コントリビュート)
- [📜 ライセンス](#-ライセンス)

<br/>

</details>

## 📺 デモ

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 はじめに

Mimik は繰り返しの作業を数秒で、共有できる手順書に変えます。ブラウザ拡張はタブを記録し、デスクトップアプリは画面上のどのアプリでも記録します。どちらも完全にあなたのマシン上で動きます。バックエンドもアカウントもテレメトリもなく、何ひとつ端末の外には出ません。

社内ツールの手順をまとめるときも、製品チュートリアルを書くときも、同僚をオンボーディングするときも、Mimik がクリック・キー入力・画面遷移をすべて自動で記録するので、あなたは作業そのものに集中できます。

意味のある操作はすべてステップになります。ボタンやリンクのクリック、フォーム入力、キーボードショートカット、クリップボード操作、ドラッグ、ページ遷移。近い要素への連続クリックはまとめられるので手順書が散らかりません。クリックはページが遷移する前に捕まえるので、SPA でもフルリロードでも取りこぼしません。

各ステップにはスクリーンショットがつき、クリックした要素が強調されて拡大表示されます。手作業の切り抜きも、覚えるべき注釈ツールもありません。

少しのあいだ記録から目をそらしたいときは、**一時停止**で録画を終わらせずに記録だけ止められ、**再開**で続きから戻れます。スマートぼかしに入るときも同じように一時停止します。

| ブラウザ | バージョン | インストール |
| -------- | ---------- | ------------ |
| Chrome  | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge    | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| デスクトップ | ダウンロード |
| ------------ | ------------ |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb`、`.AppImage` または `.rpm`][desktop-link] |
| macOS   | [Apple silicon または Intel 用 `.dmg`][desktop-link] |

Linux のパッケージは x86_64 のみで、録画には X11 セッションが必要です。Ubuntu 24.04 以降では deb を入れてください。AppImage はその環境では起動時に終了します。

スマートぼかしとガイドミーは実際の Web ページが必要なため、拡張機能だけの機能です。それ以外は両方で使えます。

ドイツ語、英語、スペイン語、フランス語、日本語、韓国語、ブラジルポルトガル語、ロシア語、簡体中文、繁體中文に対応しています。AI の説明文の言語は別に設定できるので、Mimik を日本語で使いながら説明文は英語で生成する、といった組み合わせも自由です。

> \[!IMPORTANT]
>
> Mimik で時間が浮いたら **⭐️ リポジトリにスターを**。ほかの人が見つけやすくなります！

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="GitHub で Mimik にスターをつける" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ 機能

### 🔒 スマートぼかし

> 拡張機能のみ。スマートぼかしには実際の Web ページが必要です。

スマートぼかしは録画中に入るモードで、常時かかるフィルタではありません。**スマートぼかし**をクリックすると記録が一時停止し、Mimik がページ上の機微なデータ、メールアドレス・電話番号・社会保障番号・クレジットカード番号・IP アドレス・MAC アドレスを検出してマスクします。**完了**を押せば、そのページのスクリーンショットでは隠れたままになります。カテゴリごとに個別に切り替えられます。

独自のものを隠したいときは、手動のぼかしピッカーで任意の DOM 要素を選び、その要素が写るすべてのスクリーンショットでマスクできます。

<details>
<summary><strong>スマートぼかしが届かないもの</strong></summary>

<br/>

スマートぼかしはページ最上位フレームのテキストノードと入力値を走査します。そこには構造上の穴が実際にあります。GDPR などのためにこれに頼るなら、きれいに見えるスクリーンショットを安全だと決めつけず、必ず中身を確認してください。

| 対象外 | 理由 |
|--------|------|
| iframe の中身 | まるごとスキップ。クロスオリジンのフレームにはページ側から届きません |
| Shadow DOM | 走査はドキュメントをたどるだけで、shadow root の中には入りません |
| `<canvas>` に描かれた文字、画像の中の文字 | テキストではなくピクセルです |
| CSS の `::before` / `::after` の内容 | テキストノードではありません |
| `<select>` と `<option>` の文字 | 走査から除外しています |
| `title` や `alt` など属性にしかない値 | 走査するのはテキストノードと入力値だけです |
| 最上位以外のフレーム | オーバーレイも走査も最上位フレームでのみ動きます |
| モードに入ったタブ以外のタブ | 走査されるのはそのタブだけで、同じアプリの別タブは対象外です |
| **完了**を押したあとに現れた文字 | 走査はオーバーレイと一緒に止まるので、SPA の再描画・リストの次ページ・画面遷移はマスクされません。その場でぼかしに入り直してください |

*対応している*側で知っておくとよいことが二つあります。SVG の `<text>` 内で一致した箇所は、ぼかされるのではなく描画から取り除かれます。マスクが HTML 要素で、SVG はそれを描かないためです。データは漏れませんが、ぼけるのではなく消えます。そして一致した `<input>` や `<textarea>` は、一致部分だけでなく**フィールドごと**ぼかされます。

ぼかしはモードに入った時点から先に適用されます。それ以前に撮られたスクリーンショットにはさかのぼって適用されないので、そのステップはエディタで削除してください。

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 AI による説明文（任意）

自分の API キー（OpenAI または Anthropic）を使うと、Mimik はルールベースの `送信をクリック` ではなく、*「変更を保存するために **送信** ボタンをクリックします」*のような読みやすい説明文を書きます。

説明文はスクリーンショットではなく、軽量な DOM コンテキスト（おおよそ 50〜100 トークン）から生成されます。画像モデルより 15〜30 倍ほど安く済みます。説明文の言語（英語、スペイン語、ポルトガル語、フランス語、ドイツ語、中国語）も選べます。

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ ガイドミー再生

> 拡張機能のみ。ガイドミーには実際の Web ページが必要です。

どの手順書でも、実際のページ上でそのまま再生できます。Mimik が次にクリックすべき要素を光らせ、進み具合をステップごとに追いかけ、あなたの操作に合わせて自動で先へ進みます。同僚のオンボーディングにも、自分で手順をなぞるのにも向いています。

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ 音声ナレーション（任意）

録画しながら作業を声に出して説明すると、Mimik が話した内容をステップの説明文にします。音声は
あなた自身のキー（OpenAI または Groq）で文字起こしされ、対応するステップに結びつけられます。
一度しゃべれば、ステップを一つずつ手で書く必要はありません。

書き起こしはステップに採用された部分だけでなく、全文が残ります。手順書で**書き起こし**を開けば
話した内容がすべて見られ、どのステップにも結びつかなかった行も確認でき、好きな行をステップに
追加できます。ステップを編集しても、話した元の内容が失われることはありません。ステップエディタ
からいつでも実際に言ったとおりに戻せます。書き起こしは端末の中に留まり、エクスポートには決して
含まれず、手順書と一緒に削除されます。

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ 手順書エディタ

録り直さずに、あとから手順書を直せます。スクリーンショットの切り抜き・注釈・黒塗り、その場で
AI にステップを書き直させること、ステップのあいだに見出しやメモを挟むこと、並べ替えやまとめて
削除、そして版の履歴をさかのぼることができます。

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 動画のナレーション（任意）

エクスポート画面でオンにすると、動画エクスポートの各ステップを読み上げます。使うのはあなた自身の
OpenAI または ElevenLabs のキーです。AI の説明文用にすでに OpenAI のキーを設定していれば Mimik は
それを使い回します（独自サーバーを指しているキーは例外で、そちらに留まります）。ほかに登録する
ものはありません。ナレーションのついたステップは音声が終わるまで画面に留まるので途中で切れること
がなく、クリップはローカルにキャッシュされるため同じ手順書を再エクスポートしても費用はかかりません。

初期状態はオフです。キーを持っているだけでナレーションが始まることはなく、オンにするのはあなたです。

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 複数形式でのエクスポート

手順書は、あなたの進め方に合う形式で共有できます。

- **動画**: ナレーション入りのウォークスルー。mp4/H.264 で、カーソルが各ターゲットへ動きます。
  OpenAI や ElevenLabs の音声で全ステップを読み上げることもでき、Section 508 の観点でも使える形になります
- **GIF**: チャットのスレッドや issue のコメントに貼る短いループ
- **PDF**: 印刷向け。A4 縦で改ページは自動
- **DOCX**: Word で開いてそのまま編集
- **HTML**: 単体で完結。画像は base64 埋め込みでどこへでも共有可能
- **Markdown**: Notion、GitHub、社内ドキュメント、Wiki に貼り付け
- **Mimik ファイル**: 読み込み直せる唯一の形式。下の[手順書を共有する](#-手順書を共有する)を参照

エクスポートはすべてクライアント側で生成されます。サーバーには一切触れません。

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📦 手順書を共有する

手順書を **`.mimik` ファイル**としてエクスポートすれば、相手は自分の Mimik に読み込めます。
ステップもスクリーンショットもそのままで、編集もガイドミーでの再生もできます。中身はただの
zip で、マニフェストとスクリーンショット、それに `README.md` が入っているので、Mimik を
持っていない人にも文書として読めます。

ファイルとして持ち運べるので、共有のしかたはほかのファイルと変わりません。メールで送っても、
Slack に置いても、リポジトリにコミットしてもかまいません。アカウントもサーバーも関係ありません。

手順書には送るつもりのなかったものまで入りうるので、エクスポートは何を外に出すかを決めます。

- **ぼかした領域はファイルを書き出す前にピクセルへ焼き込まれる**ので、受け取った側が元に戻す
  手立ては残りません。
- **フィールドに入力した文字は削除されます**。保存値からだけでなく、ステップの本文・タイトル・
  リンクからも消えます。
- **リンクは既定でページのアドレスまで切り詰められ**、セッショントークンを含むクエリ文字列は
  落とされます。

スクリーンショットには撮影時に画面にあったものがそのまま写ります。写り込んだ機微なものには
ぼかしツールを使ってください。

読み込むにはダッシュボードを開いて**インポート**をクリックするか、`.mimik` ファイルを
ライブラリにドロップします。何かが追加される前に、送り手が何を削ったかを確認できます。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧩 MCP サーバー（任意）

[`apps/mcp-server`](../../apps/mcp-server/README.md) のスタンドアロン MCP サーバーは、エクスポートした `.mimik` ファイルをローカル stdio 経由で AI クライアント（Claude Desktop、Cursor など）に公開します。アシスタントは手順書の一覧表示と検索、手順書やステップの全文閲覧、ステップのスクリーンショット取得ができます。読み取り専用で、入力した値が含まれることはありません。エクスポートした手順書のフォルダを指定し、自分のドキュメントについて質問してみてください。クライアントごとのセットアップ（Claude Desktop、Claude Code、Cursor、VS Code、Windsurf、または独自のエージェントコード）と、コピーして使える設定例については、[接続ガイド](../../apps/mcp-server/CONNECT.md) をご覧ください。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 プライバシーと保存

手順書・ステップ・スクリーンショットはあなたの端末に置かれます。バックエンドもアカウントもテレメトリもありません。API キー（持ち込んだ場合）はマシンの外に出ることはなく、ローカルに保存され、あなたが選んだ提供元を直接呼ぶためだけに使われます。

手順書を共有する前に個人情報を隠すなら、まず[スマートぼかしが届かないもの](#-スマートぼかし)を読んでください。iframe、Shadow DOM、画像に描かれた文字には届きません。

マシンの外に出るものは二つあり、どちらも[プライバシーポリシー](https://mimik.westpoint.io/privacy/)に記載しています。サイトのアイコンは Google の favicon サービスから取得するため、そのサイトのドメインが送られます。そして任意機能である AI・音声ナレーション・動画ナレーションは、あなたが設定した提供元へテキストや音声を送ります。動画ナレーションが各ステップの文章を送るのはエクスポート時で、オンにしたときだけです。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 コントリビュート

どんな形の貢献も歓迎します。バグ報告、機能の提案、PR、そして翻訳。

開発環境の準備、プロジェクトの構成、コントリビューター向けの指針は [CONTRIBUTING.md](../../CONTRIBUTING.md) をご覧ください。

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 ライセンス

MIT © [Westpoint](https://github.com/westpoint-io)。詳細は [LICENSE](../../LICENSE) をご覧ください。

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
[local-link]: #-プライバシーと保存

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-プライバシーと保存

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
