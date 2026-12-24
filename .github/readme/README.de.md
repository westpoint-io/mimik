<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="Mimik Maskottchen" />

# Mimik

[English](../../README.md) · **Deutsch** · [Español](./README.es.md) · [Français](./README.fr.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md) · [Português (BR)](./README.pt-BR.md) · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

**Nimm jeden Ablauf auf, im Browser oder auf dem Desktop, und mach eine Schritt-für-Schritt-Anleitung daraus. Kein Konto, keine Cloud, kein Tracking.**

Auf Aufnahme drücken, die Sache einmal machen, und du bekommst eine saubere Anleitung mit beschrifteten Screenshots. Sprich sie ein, bearbeite sie danach, dann abspielen oder exportieren.

> **Neu:** Mimik hat jetzt einen optionalen lokalen **MCP-Server** — verbinde deinen KI-Agenten oder MCP-Client mit deinen exportierten Anleitungen und lass ihn sie auflisten, durchsuchen, lesen und Screenshots davon abrufen. Siehe [MCP-Server](#-mcp-server-optional) unten und die [Verbindungsanleitung](../../apps/mcp-server/CONNECT.md).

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
<summary><kbd>Inhaltsverzeichnis</kbd></summary>

#### TOC

- [📺 Demo](#-demo)
- [👋 Loslegen](#-loslegen)
- [✨ Funktionen](#-funktionen)
  - [🔒 Smart Blur](#-smart-blur)
  - [🧠 KI-Beschreibungen (optional)](#-ki-beschreibungen-optional)
  - [▶️ Guide Me](#️-guide-me)
  - [🎙️ Sprachaufnahme (optional)](#️-sprachaufnahme-optional)
  - [✏️ Anleitungs-Editor](#️-anleitungs-editor)
  - [🔊 Video-Vertonung (optional)](#-video-vertonung-optional)
  - [📤 Export in viele Formate](#-export-in-viele-formate)
  - [📦 Eine Anleitung teilen](#-eine-anleitung-teilen)
  - [🧩 MCP-Server (optional)](#-mcp-server-optional)
- [🔐 Datenschutz & Speicherung](#-datenschutz--speicherung)
- [🤝 Mitmachen](#-mitmachen)
- [📜 Lizenz](#-lizenz)

<br/>

</details>

## 📺 Demo

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 Loslegen

Mimik macht aus jeder wiederkehrenden Aufgabe in Sekunden eine dokumentierte, teilbare Anleitung. Die Browser-Erweiterung nimmt einen Tab auf, die Desktop-App jedes Programm auf deinem Bildschirm. Beide laufen komplett auf deinem Rechner. Kein Backend, kein Konto, keine Telemetrie, und nichts verlässt dein Gerät.

Ob du interne Tools dokumentierst, Produkt-Tutorials schreibst oder einen Kollegen einarbeitest: Mimik erfasst jeden Klick, jede Eingabe und jede Navigation automatisch, damit du dich auf die Arbeit konzentrieren kannst.

Jede relevante Aktion wird ein Schritt: Klicks auf Buttons und Links, Formulareingaben, Tastenkürzel, Zwischenablage, Drag-Events und Seitenwechsel. Schnelle Klicks auf nah beieinander liegende Elemente werden zusammengefasst, damit die Anleitung sauber bleibt, und Klicks werden abgefangen, bevor die Seite wechselt, damit bei SPAs und vollen Seitenladungen nichts verloren geht.

Jeder Schritt bekommt einen Screenshot mit dem geklickten Element hervorgehoben und herangezoomt. Kein manuelles Zuschneiden, keine Annotationswerkzeuge zu lernen.

Soll die Aufnahme kurz wegschauen? **Pause** stoppt die Erfassung, ohne die Aufnahme zu beenden, und **Weiter** macht dort weiter, wo du aufgehört hast. Smart Blur pausiert genauso.

| Browser | Version | Installieren |
| ------- | ------- | ------------ |
| Chrome  | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge    | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| Desktop | Download |
| ------- | -------- |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb`, `.AppImage` oder `.rpm`][desktop-link] |
| macOS   | [`.dmg` für Apple Silicon oder Intel][desktop-link] |

Die Linux-Pakete sind x86_64, und für die Aufnahme braucht es eine X11-Sitzung. Ab Ubuntu 24.04 installiere das deb: das AppImage schließt sich dort beim Start.

Smart Blur und Guide Me brauchen eine echte Webseite, deshalb gibt es sie nur in der Erweiterung. Alles andere funktioniert auf beiden.

Verfügbar auf Deutsch, Englisch, Spanisch, Französisch, Japanisch, Koreanisch, brasilianischem Portugiesisch, Russisch, vereinfachtem Chinesisch und traditionellem Chinesisch. Die Sprache der KI-Beschreibungen stellst du getrennt ein, du kannst Mimik also auf Deutsch laufen lassen und Anleitungen auf Spanisch erzeugen, oder jede andere Kombination.

> \[!IMPORTANT]
>
> **⭐️ Gib dem Repo einen Stern**, wenn Mimik dir Zeit spart. Das hilft anderen, es zu finden!

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="Mimik auf GitHub einen Stern geben" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ Funktionen

### 🔒 Smart Blur

> Nur in der Erweiterung. Smart Blur braucht eine echte Webseite.

Smart Blur ist ein Modus, den du während der Aufnahme aufrufst, kein dauerhafter Filter. Klick auf **Smart Blur** und die Erfassung pausiert, Mimik erkennt und maskiert sensible Daten auf der Seite — E-Mail-Adressen, Telefonnummern, Sozialversicherungsnummern, Kreditkarten, IP-Adressen, MAC-Adressen — und Screenshots dieser Seite halten das verborgen, sobald du auf **Fertig** klickst. Jede Kategorie lässt sich einzeln schalten.

Du willst etwas Eigenes unkenntlich machen? Mit der manuellen Auswahl markierst du ein beliebiges DOM-Element und maskierst es in jedem Screenshot, in dem es auftaucht.

<details>
<summary><strong>Was Smart Blur nicht abdeckt</strong></summary>

<br/>

Smart Blur durchsucht Textknoten und Eingabewerte im obersten Frame der Seite. Das lässt echte Lücken, alle strukturell. Wenn du dich für die DSGVO oder Ähnliches darauf verlässt, prüf die Screenshots, statt anzunehmen, dass ein sauberer Screenshot auch ein sicherer ist:

| Nicht abgedeckt | Warum |
|-----------------|-------|
| Inhalte in iframes | Komplett übersprungen; Cross-Origin-Frames sind von der Seite aus nicht erreichbar |
| Shadow DOM | Die Suche läuft durch das Dokument und steigt nicht in Shadow Roots hinab |
| Text auf einem `<canvas>` und Text in Bildern | Pixel, kein Text |
| CSS-`::before`- / `::after`-Inhalte | Kein Textknoten |
| Text in `<select>` und `<option>` | Von der Suche ausgenommen |
| Werte, die nur in Attributen stehen, etwa `title` oder `alt` | Nur Textknoten und Eingabewerte werden durchsucht |
| Andere Frames als der oberste | Overlay und Suche laufen nur im obersten Frame |
| Jeder Tab außer dem, in dem du den Modus aufgerufen hast | Nur dieser Tab wird durchsucht, ein zweiter Tab derselben App nicht |
| Text, der nach dem Klick auf **Fertig** erscheint | Die Suche endet mit dem Overlay, also bleiben ein SPA-Rerender, die nächste Seite einer Liste oder eine Navigation unmaskiert — ruf Blur dort erneut auf |

Zwei Dinge zu dem, was *abgedeckt* ist: ein Treffer in SVG-`<text>` wird aus der Darstellung entfernt statt unkenntlich gemacht, weil die Maske ein HTML-Element ist, das SVG nicht zeichnet — die Daten entweichen nicht, sie verschwinden aber, statt verwischt zu werden. Und ein passendes `<input>` oder `<textarea>` wird **als ganzes Feld** maskiert, nicht nur der gefundene Teil.

Blur gilt ab dem Moment, in dem du den Modus aufrufst. Vorher aufgenommene Screenshots werden nicht nachträglich maskiert — lösch diese Schritte stattdessen im Editor.

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 KI-Beschreibungen (optional)

Bring deinen eigenen API-Key mit (OpenAI oder Anthropic) und Mimik schreibt lesbare Schrittbeschreibungen wie *"Klicke auf **Absenden**, um die Änderungen zu speichern"* statt des regelbasierten `Absenden klicken`.

Die Beschreibungen entstehen aus einem schlanken DOM-Kontext (ca. 50-100 Tokens), nicht aus Screenshots. Grob 15-30x günstiger als Vision-Modelle. Du wählst die Sprache der Beschreibungen selbst (Englisch, Spanisch, Portugiesisch, Französisch, Deutsch, Chinesisch).

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ Guide Me

> Nur in der Erweiterung. Guide Me braucht eine echte Webseite.

Spiel jede Anleitung live auf einer echten Seite ab. Mimik hebt das nächste zu klickende Element hervor, verfolgt deinen Fortschritt Schritt für Schritt und geht automatisch weiter, während du arbeitest. Ideal, um Kollegen einzuarbeiten oder einen Ablauf selbst durchzugehen.

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ Sprachaufnahme (optional)

Sprich den Ablauf laut mit, während du aufnimmst, und Mimik macht aus dem Gesagten die
Schrittbeschreibungen. Das Audio wird mit deinem eigenen Key (OpenAI oder Groq) transkribiert und
den passenden Schritten zugeordnet, du erzählst also einmal, statt jeden Schritt von Hand zu tippen.

Das vollständige Transkript bleibt erhalten, nicht nur die Teile, die es in einen Schritt geschafft
haben. Öffne **Transkript** bei einer Anleitung, um alles Gesagte zu sehen, auch die Zeilen, denen
nichts zugeordnet wurde, und füge beliebige davon einem Schritt hinzu. Einen Schritt zu bearbeiten
zerstört das gesprochene Original nie — der Schritt-Editor kann immer wiederherstellen, was du
tatsächlich gesagt hast. Das Transkript bleibt auf deinem Gerät, ist nie Teil eines Exports und wird
mit der Anleitung gelöscht.

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ Anleitungs-Editor

Repariere eine Anleitung im Nachhinein, ohne neu aufzunehmen. Schneide zu, beschrifte und schwärze
jeden Screenshot, schreib einen Schritt direkt mit KI um, setz Überschriften und Notizen zwischen
die Schritte, sortier um oder lösch mehrere auf einmal, und spring über die Versionshistorie zurück.

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 Video-Vertonung (optional)

Schalte sie im Export-Panel ein und jeder Schritt eines Video-Exports wird vorgelesen, mit deinem
eigenen OpenAI- oder ElevenLabs-Key. Wenn du für die KI-Beschreibungen schon einen OpenAI-Key
hinterlegt hast, nutzt Mimik ihn weiter (außer er zeigt auf einen eigenen Server, dessen Key dort
bleibt) — es gibt nichts weiter anzumelden. Vertonte Schritte bleiben so lange stehen, bis die
Stimme fertig ist, damit nichts abgeschnitten wird, und die Clips werden lokal zwischengespeichert,
ein erneuter Export derselben Anleitung kostet also nichts.

Standardmäßig aus: einen Key zu hinterlegen schaltet die Vertonung nie ein, das machst du.

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 Export in viele Formate

Teil deine Anleitungen in dem Format, das zu deinem Ablauf passt:

- **Video**: vertonter Durchlauf, mp4/H.264, mit dem Cursor, der zu jedem Ziel wandert — optional mit
  einer OpenAI- oder ElevenLabs-Stimme, die jeden Schritt vorliest, was den Export auch nach Section 508 nutzbar macht
- **GIF**: kurzer Loop für einen Chat-Thread oder einen Issue-Kommentar
- **PDF**: druckfertig, A4 hochkant mit automatischen Seitenumbrüchen
- **DOCX**: in Word öffnen und weiterbearbeiten
- **HTML**: in sich geschlossen, überall teilbar, Bilder als base64 eingebettet
- **Markdown**: einfügen in Notion, GitHub, interne Dokus, Wikis
- **Mimik-Datei**: das einzige Format, das sich wieder importieren lässt — siehe [Eine Anleitung teilen](#-eine-anleitung-teilen) unten

Alle Exporte entstehen im Browser. Nichts geht über einen Server.

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📦 Eine Anleitung teilen

Exportiere eine Anleitung als **`.mimik`-Datei** und jemand anderes kann sie in sein eigenes
Mimik importieren — gleiche Schritte, gleiche Screenshots, weiterhin bearbeitbar und weiterhin
mit Guide Me abspielbar. Es ist ein einfaches Zip: ein Manifest, die Screenshots und eine
`README.md`, damit die Datei auch für jemanden ohne Mimik noch als Dokument lesbar ist.

Sie wandert als Datei, Teilen funktioniert also wie bei allem anderen auch — per Mail, in Slack
abgelegt, in ein Repo committet. Kein Konto und kein Server im Spiel.

Weil eine Anleitung mehr enthalten kann, als du senden wolltest, entscheidet der Export, was rausgeht:

- **Unkenntlich gemachte Bereiche sind in die Pixel eingebrannt**, bevor die Datei geschrieben wird,
  der Empfänger hat also nichts zum Zurückholen.
- **Was du in Felder getippt hast, wird entfernt** aus Schritttext, Titel und Links, nicht nur aus
  dem gespeicherten Wert.
- **Links werden standardmäßig auf die Seitenadresse gekürzt**, wodurch die Query-Strings mit
  Session-Tokens wegfallen.

Screenshots zeigen weiterhin, was beim Aufnehmen auf dem Bildschirm war — nutz das Blur-Werkzeug
für alles Sensible, das die Kamera erwischt hat.

Zum Importieren öffne das Dashboard und klick auf **Importieren**, oder zieh eine `.mimik`-Datei
auf deine Bibliothek. Du siehst, was der Absender entfernt hat, bevor etwas hinzugefügt wird.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧩 MCP-Server (optional)

Der eigenständige MCP-Server in [`apps/mcp-server`](../../apps/mcp-server/README.md) stellt deine exportierten `.mimik`-Dateien AI-Clients (Claude Desktop, Cursor, ...) über lokales stdio bereit. Dein Assistent kann deine Anleitungen auflisten und durchsuchen, eine Anleitung oder einen Schritt vollständig lesen und Schritt-Screenshots abrufen — schreibgeschützt und ohne jemals eingegebene Werte. Zeige ihn auf einen Ordner mit exportierten Anleitungen und stelle Fragen zu deiner eigenen Dokumentation. Die [Verbindungsanleitung](../../apps/mcp-server/CONNECT.md) erklärt die Einrichtung pro Client (Claude Desktop, Claude Code, Cursor, VS Code, Windsurf oder dein eigener Agenten-Code) und enthält kopierfertige Konfigurationsbeispiele.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 Datenschutz & Speicherung

Anleitungen, Schritte und Screenshots liegen auf deinem Gerät. Es gibt kein Backend, kein Konto, keine Telemetrie. Deine API-Keys (falls du welche mitbringst) verlassen deinen Rechner nie — sie liegen lokal und werden genutzt, um den von dir gewählten Anbieter direkt aufzurufen.

Wenn du persönliche Daten maskierst, bevor du eine Anleitung teilst, lies zuerst [was Smart Blur nicht abdeckt](#-smart-blur) — es erreicht keine iframes, kein Shadow DOM und keinen in Bilder gezeichneten Text.

Zwei Dinge verlassen deinen Rechner, beide in der [Datenschutzerklärung](https://mimik.westpoint.io/privacy/) dokumentiert: Website-Icons werden über Googles Favicon-Dienst geholt, was die Domain der jeweiligen Seite sendet, und die optionalen Funktionen für KI, Sprachaufnahme und Video-Vertonung senden Text oder Audio an den von dir eingerichteten Anbieter — die Vertonung sendet den Text jedes Schritts beim Export, und nur wenn du sie einschaltest.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 Mitmachen

Jede Art von Beitrag ist willkommen: Fehlerberichte, Feature-Wünsche, PRs und Übersetzungen.

Siehe [CONTRIBUTING.md](../../CONTRIBUTING.md) für das Entwicklungs-Setup, den Aufbau des Projekts und die Richtlinien für Beitragende.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 Lizenz

MIT © [Westpoint](https://github.com/westpoint-io). Siehe [LICENSE](../../LICENSE) für die Details.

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
[local-link]: #-datenschutz--speicherung

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-datenschutz--speicherung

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
