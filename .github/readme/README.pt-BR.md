<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="Mascote do Mimik" />

# Mimik

[English](../../README.md) · [Deutsch](./README.de.md) · [Español](./README.es.md) · [Français](./README.fr.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md) · **Português (BR)** · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

**Captura qualquer fluxo, no navegador ou no desktop, e transforma num guia passo a passo. Sem conta, sem nuvem, sem rastreio.**

Clica em gravar, faz o que precisa, e recebe um guia caprichado com capturas de tela anotadas. Edita, reproduz ou exporta.

> **Novo:** O Mimik agora inclui um **servidor MCP** local opcional: conecte seu agente de IA ou cliente MCP aos seus guias exportados e deixe-o listar, pesquisar, ler e buscar capturas de tela deles. Veja [Servidor MCP](#-servidor-mcp-opcional) abaixo e o [guia de conexão](../../apps/mcp-server/CONNECT.md).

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
<summary><kbd>Sumário</kbd></summary>

#### TOC

- [📺 Demo](#-demo)
- [👋 Começando](#-começando)
- [✨ Funcionalidades](#-funcionalidades)
  - [🔒 Desfoque inteligente](#-desfoque-inteligente)
  - [🧠 Descrições por IA (opcional)](#-descrições-por-ia-opcional)
  - [▶️ Reprodução com Me guie](#️-reprodução-com-me-guie)
  - [🎙️ Narração por voz (opcional)](#️-narração-por-voz-opcional)
  - [✏️ Editor de guias](#️-editor-de-guias)
  - [🔊 Narração do vídeo (opcional)](#-narração-do-vídeo-opcional)
  - [📤 Exportação multi-formato](#-exportação-multi-formato)
  - [🧩 Servidor MCP (opcional)](#-servidor-mcp-opcional)
- [🔐 Privacidade e armazenamento](#-privacidade-e-armazenamento)
- [🤝 Contribuir](#-contribuir)
- [📜 Licença](#-licença)

<br/>

</details>

## 📺 Demo

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 Começando

O Mimik transforma qualquer tarefa repetitiva num guia documentado e compartilhável em segundos. A extensão do navegador grava uma aba, e o app de desktop grava qualquer aplicativo da tua tela. Os dois rodam inteiros na tua máquina. Sem backend, sem conta, sem telemetria, e nada sai do teu dispositivo.

Seja documentando ferramentas internas, escrevendo tutoriais do produto, ou integrando um colega novo, o Mimik captura cada clique, tecla e navegação automaticamente pra tu focar no que importa.

Cada ação relevante vira um passo: cliques em botões e links, campos de formulário, atalhos de teclado, ações da área de transferência, arrastos e navegações. Cliques rápidos em elementos próximos são agrupados pros guias ficarem limpos, e o clique é interceptado antes da página navegar, então nada se perde em SPAs nem em carregamentos completos.

Cada passo ganha uma captura com o elemento clicado destacado e ampliado. Sem recortar na mão, sem ferramenta de anotação pra aprender.

Precisa que a gravação olhe pro outro lado por um instante? **Pausar** para a captura sem encerrar a gravação, e **Retomar** segue de onde tu parou. Entrar no Desfoque inteligente pausa do mesmo jeito.

| Navegador | Versão | Instalação |
| --------- | ------ | ---------- |
| Chrome    | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox   | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge      | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| Desktop | Download |
| ------- | -------- |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb`, `.AppImage` ou `.rpm`][desktop-link] |
| macOS   | [`.dmg` para Apple silicon ou Intel][desktop-link] |

Os pacotes de Linux são x86_64, e gravar precisa de uma sessão X11. No Ubuntu 24.04 e mais novos, instala o deb: lá o AppImage fecha ao abrir.

O desfoque inteligente e o Me guie precisam de uma página web ao vivo, então são só da extensão. O resto funciona nos dois.

Disponível em alemão, inglês, espanhol, francês, japonês, coreano, português brasileiro, russo, chinês simplificado e chinês tradicional. O idioma das descrições de IA é configurado separadamente, então tu pode usar o Mimik em inglês e gerar os guias em português, ou qualquer combinação.

> \[!IMPORTANT]
>
> **⭐️ Dá uma estrela no repo** se o Mimik te economiza tempo. Ajuda outras pessoas a descobrirem ele.

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="Dê uma estrela ao Mimik no GitHub" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ Funcionalidades

### 🔒 Desfoque inteligente

> Só na extensão. O desfoque inteligente precisa de uma página web ao vivo.

O Desfoque inteligente é um modo que tu ativa durante a gravação, não um filtro sempre ligado. Clica em **Desfoque inteligente** e a captura pausa, o Mimik detecta e mascara os dados sensíveis da página — e-mails, telefones, CPFs, cartões de crédito, IPs, endereços MAC — e as capturas dessa página mantêm eles escondidos depois que tu clica em **Pronto**. Liga ou desliga cada categoria do jeito que tu quiser.

Precisa esconder algo específico? O seletor manual deixa tu escolher qualquer elemento do DOM e mascarar ele em todas as capturas onde aparecer.

<details>
<summary><strong>O que o Desfoque inteligente não alcança</strong></summary>

<br/>

O Desfoque inteligente varre nós de texto e valores de campos no frame principal da página. Isso deixa lacunas reais, todas estruturais. Se tu depende disso para LGPD, GDPR ou algo do tipo, confere as capturas em vez de assumir que uma captura limpa é uma captura segura:

| Não coberto | Por quê |
|-------------|---------|
| Conteúdo dentro de iframes | Ignorado por completo; frames de outra origem são inalcançáveis |
| Shadow DOM | A varredura percorre o documento e não entra nos shadow roots |
| Texto pintado num `<canvas>` e texto dentro de imagens | São pixels, não texto |
| Conteúdo CSS `::before` / `::after` | Não é nó de texto |
| Texto de `<select>` e `<option>` | Excluído da varredura |
| Valores que só existem em atributos, como `title` ou `alt` | Só nós de texto e valores de campos são lidos |
| Frames que não o principal | O overlay e a varredura rodam só no frame principal |
| Qualquer aba que não a que tu ativou o modo | Só aquela aba é varrida; outra com a mesma app não |
| Texto que aparece depois do **Pronto** | A varredura para junto com o overlay, então um re-render da SPA, a próxima página de uma lista ou uma navegação ficam sem máscara — entra no Blur de novo lá |

Duas coisas que vale saber sobre o que é tratado: um casamento dentro de `<text>` de SVG é removido do render em vez de desfocado, porque a máscara é um elemento HTML que o SVG não desenha — o dado não escapa, mas desaparece em vez de desfocar. E um `<input>` ou `<textarea>` que casa é desfocado **por inteiro**, não só o trecho que casou.

O desfoque vale do momento em que tu entra no modo pra frente. Capturas feitas antes não são mascaradas retroativamente — apaga esses passos no editor.

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 Descrições por IA (opcional)

Traz a tua API key (OpenAI ou Anthropic) e o Mimik gera descrições naturais tipo *"Clique no botão **Enviar** pra salvar as alterações"* ao invés de `Click button "Submit"`.

As descrições são geradas a partir de um contexto leve do DOM (~50-100 tokens), não das capturas. Umas 15-30 vezes mais barato que modelos com visão. Escolhe o idioma das descrições (inglês, espanhol, português, francês, alemão, chinês).

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ Reprodução com Me guie

> Só na extensão. O Me guie precisa de uma página web ao vivo.

Reproduz qualquer guia ao vivo numa página real. O Mimik destaca o próximo elemento, marca teu progresso passo a passo, e avança sozinho conforme tu vai interagindo. Perfeito pra integrar colegas ou pra se guiar num processo tu mesmo.

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ Narração por voz (opcional)

Fala em voz alta enquanto grava e o Mimik transforma o que tu disse nas descrições dos passos. O
áudio é transcrito com a tua própria key (OpenAI ou Groq) e casado com o passo a que pertence,
então tu narra uma vez em vez de escrever cada passo na mão.

A transcrição inteira fica guardada, não só o que virou passo. Abre **Transcrição** num guia pra ver
tudo o que tu falou, inclusive as falas que não casaram com nada, e adiciona qualquer uma delas a um
passo. Editar um passo também não destrói o original falado: o editor sempre consegue devolver o que
tu realmente disse. A transcrição fica no teu dispositivo, nunca faz parte de um guia exportado e é apagada
junto com o guia.

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ Editor de guias

Ajusta um guia depois sem regravar. Recorta, anota e censura qualquer captura, reescreve um passo
com IA sem sair do editor, coloca títulos e notas entre os passos, reordena ou apaga em lote, e
volta atrás pelo histórico de versões.

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 Narração do vídeo (opcional)

Ative no painel de exportação e cada passo do vídeo será lido em voz alta, com sua própria chave da
OpenAI ou ElevenLabs. Se você já configurou uma chave da OpenAI para as descrições com IA, o Mimik
reaproveita — não há mais nada para assinar, a menos que as descrições com IA usem um servidor próprio, cuja chave fica só lá. Passos narrados ficam na tela até a voz terminar, então
nada é cortado, e os clipes ficam em cache local para que reexportar o mesmo guia não custe nada.

Desligada por padrão: ter uma chave nunca liga a narração; você liga.

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 Exportação multi-formato

Compartilha os guias no formato que melhor cabe no teu fluxo:

- **Vídeo**: passo a passo narrado, mp4/H.264, com o cursor indo até cada alvo — opcionalmente com uma
  narração da ElevenLabs lendo cada passo, o que também deixa o vídeo adequado à Seção 508
- **PDF**: pronto pra imprimir, A4 retrato com quebras de página automáticas
- **DOCX**: abre e continua editando no Word
- **HTML**: autônomo, compartilha em qualquer lugar, imagens embutidas em base64
- **Markdown**: cola no Notion, GitHub, docs internas, wikis

Todas as exportações são geradas no cliente. Nada passa por servidor.

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧩 Servidor MCP (opcional)

O servidor MCP independente em [`apps/mcp-server`](../../apps/mcp-server/README.md) expõe seus arquivos `.mimik` exportados para clientes de IA (Claude Desktop, Cursor, ...) via stdio local. Seu assistente pode listar e pesquisar seus guias, ler um guia ou etapa completa e buscar capturas de tela das etapas, somente leitura e sem nunca incluir os valores digitados. Aponte-o para uma pasta de guias exportados e faça perguntas sobre sua própria documentação. Veja o [guia de conexão](../../apps/mcp-server/CONNECT.md) para a configuração por cliente (Claude Desktop, Claude Code, Cursor, VS Code, Windsurf ou seu próprio código de agente) e exemplos de configuração prontos para copiar.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 Privacidade e armazenamento

Teus guias, passos e capturas ficam no teu dispositivo. Sem backend, sem conta, sem telemetria. Tuas API keys (se tu usar alguma) nunca saem da tua máquina. Ficam salvas localmente e são usadas pra chamar direto o provedor que tu escolheu.

Se tu está mascarando dados pessoais antes de compartilhar um guia, lê primeiro [o que o Desfoque inteligente não alcança](#-desfoque-inteligente): ele não chega em iframes, shadow DOM nem texto desenhado dentro de imagens.

Duas coisas saem da tua máquina, as duas documentadas na [política de privacidade](https://mimik.westpoint.io/privacy/): os ícones dos sites são buscados no serviço de favicons do Google, o que envia o domínio daquele site, e os recursos opcionais de IA, narração por voz e narração do vídeo mandam texto ou áudio pro provedor que tu configurou — a narração do vídeo envia o texto de cada passo na hora de exportar, e só se tu ligar.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 Contribuir

Todo tipo de contribuição é bem-vinda: relatos de bug, ideias novas, PRs e traduções.

Olha o [CONTRIBUTING.md](../../CONTRIBUTING.md) pro setup de dev, a estrutura do projeto, e as diretrizes pra contribuidores.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 Licença

MIT © [Westpoint](https://github.com/westpoint-io). Olha o [LICENSE](../../LICENSE) pros detalhes.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

<!-- LINK GROUP -->

[back-to-top]: https://img.shields.io/badge/-BACK_TO_TOP-1E1B4B?style=flat-square

[license-shield]: https://img.shields.io/badge/license-MIT-4F46E5?style=flat-square&labelColor=1E1B4B
[license-link]: ./LICENSE

[mv3-shield]: https://img.shields.io/badge/manifest-v3-3730A3?style=flat-square&labelColor=1E1B4B
[mv3-link]: https://developer.chrome.com/docs/extensions/mv3/intro/

[local-shield]: https://img.shields.io/badge/storage-100%25%20local-4F46E5?style=flat-square&labelColor=1E1B4B
[local-link]: #-armazenamento-100-local

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-armazenamento-100-local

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
