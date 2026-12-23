<div align="center"><a name="readme-top"></a>

<img src="../../apps/extension/public/mascot.svg" width="140" height="140" alt="تميمة Mimik" />

# Mimik

[English](../../README.md) · **العربية** · [Deutsch](./README.de.md) · [Español](./README.es.md) · [Français](./README.fr.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md) · [Português (BR)](./README.pt-BR.md) · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md)

**سجّل أي سير عمل تلقائيًا وحوّله إلى دليل خطوة بخطوة، في متصفحك أو على سطح مكتبك. بلا حساب، بلا سحابة، بلا تتبّع.**

اضغط على تسجيل، نفّذ المهمة، واحصل على دليل مُنسّق بلقطات شاشة مشروحة. علّق عليه صوتيًا أثناء العمل، وعدّله بعد ذلك، ثم أعد تشغيله أو صدّره.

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
<summary><kbd>المحتويات</kbd></summary>

#### TOC

- [📺 عرض توضيحي](#-عرض-توضيحي)
- [👋 البداية](#-البداية)
- [✨ المزايا](#-المزايا)
  - [🔒 التمويه الذكي](#-التمويه-الذكي)
  - [🧠 أوصاف الذكاء الاصطناعي (اختياري)](#-أوصاف-الذكاء-الاصطناعي-اختياري)
  - [▶️ أرشدني](#️-أرشدني)
  - [🎙️ السرد الصوتي (اختياري)](#️-السرد-الصوتي-اختياري)
  - [✏️ محرّر الأدلة](#️-محرّر-الأدلة)
  - [🔊 التعليق الصوتي للفيديو (اختياري)](#-التعليق-الصوتي-للفيديو-اختياري)
  - [📤 التصدير بصيغ متعددة](#-التصدير-بصيغ-متعددة)
  - [📦 مشاركة دليل](#-مشاركة-دليل)
- [🔐 الخصوصية والتخزين](#-الخصوصية-والتخزين)
- [🤝 المساهمة](#-المساهمة)
- [📜 الترخيص](#-الترخيص)

<br/>

</details>

## 📺 عرض توضيحي

https://github.com/user-attachments/assets/f71f5898-ee5e-4b22-b9fd-d5b45af73459

## 👋 البداية

يحوّل Mimik أي مهمة متكررة إلى دليل موثّق وقابل للمشاركة في ثوانٍ. تسجّل إضافة المتصفح تبويبًا واحدًا، ويسجّل تطبيق سطح المكتب أي تطبيق على شاشتك. كلاهما يعمل بالكامل على جهازك: لا خادم، ولا حساب، ولا قياسات استخدام، ولا شيء يغادر جهازك أبدًا.

سواء كنت توثّق أدوات داخلية، أو تكتب شروحًا لمنتج، أو تُعرّف زميلًا جديدًا بالعمل، يلتقط Mimik كل نقرة وضغطة مفتاح وتنقّل تلقائيًا حتى تتفرّغ أنت للعمل نفسه.

كل إجراء ذي معنى يصبح خطوة: النقر على الأزرار والروابط، وإدخال النماذج، واختصارات لوحة المفاتيح، وعمليات الحافظة، وأحداث السحب، والتنقّل بين الصفحات. تُدمج النقرات السريعة على عناصر متجاورة حتى تبقى الأدلة نظيفة، وتُلتقط النقرات قبل أن تغادر الصفحة، فلا يضيع شيء في التطبيقات أحادية الصفحة أو عند إعادة تحميل الصفحة بالكامل.

تحصل كل خطوة على لقطة شاشة يُبرَز فيها العنصر المنقور ويُقرَّب إليه. بلا اقتصاص يدوي، وبلا أدوات شرح تحتاج إلى تعلّمها.

هل تريد أن يصرف التسجيل نظره للحظة؟ يوقف **إيقاف مؤقت** الالتقاط دون إنهاء التسجيل، ويتابع **استئناف** من حيث توقفت. والدخول إلى التمويه الذكي يوقفه مؤقتًا بالطريقة نفسها.

| المتصفح | الإصدار | التثبيت |
| ------- | ------- | ------- |
| Chrome  | [![Chrome Version][chrome-version-shield]][chrome-link]   | [Chrome Web Store][chrome-link] |
| Firefox | [![Firefox Version][firefox-version-shield]][firefox-link] | [Firefox Add-ons][firefox-link]  |
| Edge    | [![Edge Version][edge-version-shield]][edge-link]          | [Microsoft Edge Add-ons][edge-link] |

| سطح المكتب | التنزيل |
| ---------- | ------- |
| Windows | [`.exe`][desktop-link] |
| Linux   | [`.deb` أو `.AppImage` أو `.rpm`][desktop-link] |
| macOS   | [`.dmg` لمعالجات Apple silicon أو Intel][desktop-link] |

حزم Linux من نوع x86_64، والتسجيل يحتاج إلى جلسة X11. على Ubuntu 24.04 وما بعدها، ثبّت حزمة deb: إذ تُغلق حزمة AppImage نفسها عند التشغيل هناك.

يحتاج التمويه الذكي وميزة «أرشدني» إلى صفحة ويب حيّة، لذا فهما في الإضافة فقط. وكل ما عدا ذلك يعمل على الاثنين.

متوفر بالعربية والألمانية والإنجليزية والإسبانية والفرنسية واليابانية والكورية والبرتغالية البرازيلية والروسية والصينية المبسطة والصينية التقليدية. وتُضبط لغة أوصاف الذكاء الاصطناعي على حدة، فيمكنك تشغيل Mimik بالإنجليزية وتوليد الأدلة بالإسبانية، أو أي مزيج تريده.

> \[!IMPORTANT]
>
> **⭐️ ضع نجمة على المستودع** إذا وفّر لك Mimik وقتًا. هذا يساعد غيرك على اكتشافه!

<a href="https://github.com/westpoint-io/mimik">
  <img width="100%" alt="Star Mimik on GitHub" src="https://github.com/user-attachments/assets/80d304da-a765-4bde-bf49-b1bdcb4fe804" />
</a>

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## ✨ المزايا

### 🔒 التمويه الذكي

> في الإضافة فقط. يحتاج التمويه الذكي إلى صفحة ويب حيّة.

التمويه الذكي وضع تدخل إليه أثناء التسجيل، وليس مرشّحًا يعمل دائمًا. اضغط **تمويه ذكي** فيتوقف الالتقاط مؤقتًا، ويكتشف Mimik البيانات الحساسة في الصفحة ويحجبها: عناوين البريد الإلكتروني وأرقام الهواتف وأرقام الضمان الاجتماعي وبطاقات الائتمان وعناوين IP وعناوين MAC، وتبقى لقطات شاشة تلك الصفحة محجوبة بعد ضغطك على **تم**. ويمكنك تفعيل كل فئة على حدة.

هل تريد تمويه شيء مخصص؟ يتيح لك مُنتقي التمويه اليدوي اختيار أي عنصر في الصفحة وحجبه في كل لقطة شاشة يظهر فيها.

<details>
<summary><strong>ما لا يغطيه التمويه الذكي</strong></summary>

<br/>

يعمل التمويه الذكي بفحص العُقد النصية وقيم الحقول في الإطار العلوي للصفحة، وهذا يترك ثغرات حقيقية، كلها بنيوية. إذا كنت تعتمد عليه في الامتثال للائحة GDPR أو ما شابهها، فافحص لقطات شاشتك بدل افتراض أن اللقطة النظيفة لقطة آمنة:

| غير مشمول | السبب |
|-----------|-------|
| المحتوى داخل إطارات iframe | يُتخطّى بالكامل؛ والإطارات من أصل مختلف لا يمكن الوصول إليها من الصفحة |
| Shadow DOM | يمشي الفحص في المستند ولا ينزل إلى جذور الظل |
| النص المرسوم على `<canvas>`، والنص داخل الصور | بكسلات، لا نصوص |
| محتوى CSS في `::before` / `::after` | ليس عقدة نصية |
| نص `<select>` و`<option>` | مستثنى من الفحص |
| القيم الموجودة في السمات فقط، مثل `title` أو `alt` | لا يُفحَص سوى العُقد النصية وقيم الحقول |
| الإطارات غير الإطار العلوي | تعمل الطبقة والفحص في الإطار العلوي وحده |
| أي تبويب غير الذي دخلت الوضع فيه | لا يُفحَص سوى ذلك التبويب؛ أما تبويب ثانٍ على التطبيق نفسه فلا |
| النص الذي يظهر بعد ضغطك على **تم** | يتوقف الفحص مع الطبقة، فإعادة رسم تطبيق أحادي الصفحة أو الصفحة التالية من قائمة أو أي تنقّل يبقى بلا حجب، فادخل وضع التمويه هناك من جديد |

أمران يستحقان المعرفة عما *يُعالَج* فعلًا: المطابقة داخل عنصر SVG `<text>` تُحذف من العرض بدل أن تُموّه، لأن الحاجب عنصر HTML لن ترسمه SVG، فالبيانات لا تتسرّب لكنها تختفي بدل أن تُموّه. وأي `<input>` أو `<textarea>` مطابق يُموّه **كحقل كامل**، لا الجزء المطابق منه وحده.

يسري التمويه من لحظة دخولك الوضع فصاعدًا. أما لقطات الشاشة الملتقطة قبل ذلك فلا تُحجب بأثر رجعي، فاحذف تلك الخطوات من المحرّر بدلًا من ذلك.

</details>

https://github.com/user-attachments/assets/f30fbcde-a705-45aa-b7bd-374e4762e6be

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🧠 أوصاف الذكاء الاصطناعي (اختياري)

أحضر مفتاح API الخاص بك (OpenAI أو Anthropic) فيولّد Mimik أوصاف خطوات مقروءة مثل *«اضغط زر **إرسال** لحفظ التغييرات»* بدل الوصف المبني على القواعد `Click Submit`.

تُولَّد الأوصاف من سياق خفيف من الصفحة (نحو 50 إلى 100 رمز)، لا من لقطات الشاشة، أي أرخص بنحو 15 إلى 30 ضعفًا من نماذج الرؤية. واختر اللغة التي تريد الأوصاف بها (الإنجليزية أو الإسبانية أو البرتغالية أو الفرنسية أو الألمانية أو الصينية).

https://github.com/user-attachments/assets/ce797986-56d1-4f72-b149-17463684cdd7

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ▶️ أرشدني

> في الإضافة فقط. تحتاج ميزة «أرشدني» إلى صفحة ويب حيّة.

أعد تشغيل أي دليل مباشرة على صفحة حقيقية. يُبرز Mimik العنصر التالي الذي ينبغي النقر عليه، ويتابع تقدّمك خطوة خطوة، وينتقل تلقائيًا كلما تفاعلت. مثالي لتعريف الزملاء بالعمل أو للسير في إجراء بنفسك.

https://github.com/user-attachments/assets/8df5662f-e5e1-4a79-9c84-6f38becc4d03

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🎙️ السرد الصوتي (اختياري)

تحدّث عن سير العمل بصوت عالٍ أثناء التسجيل، فيحوّل Mimik ما قلته إلى أوصاف الخطوات. يُنسَخ الصوت نصيًا بمفتاحك الخاص (OpenAI أو Groq) ويُطابَق بالخطوات التي يخصّها، فتسرد مرة واحدة بدل كتابة كل خطوة بيدك.

يُحفظ النص الكامل، لا الأجزاء التي دخلت الخطوات وحدها. افتح **النص المنسوخ** في أي دليل لترى كل ما قلته، بما في ذلك السطور التي لم تُطابَق بشيء، وأضف أيًّا منها إلى خطوة. وتعديل خطوة لا يتلف الأصل المنطوق أبدًا: يستطيع محرّر الخطوات دائمًا أن يعيد ما قلته فعلًا. يبقى النص المنسوخ على جهازك، ولا يكون أبدًا جزءًا من دليل مُصدَّر، ويُحذف مع الدليل.

https://github.com/user-attachments/assets/41ef17fd-0d02-4e17-81c6-30ba2b7c47d0

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### ✏️ محرّر الأدلة

أصلح أي دليل بعد تسجيله دون إعادة التسجيل. اقتصّ أي لقطة شاشة وأضف إليها ملاحظات وأخفِ أجزاءها، وأعد كتابة أي خطوة بالذكاء الاصطناعي داخل المحرّر، وأدرج عناوين وملاحظات بين الخطوات، وأعد الترتيب أو احذف دفعة واحدة، وارجع في سجل الإصدارات.

https://github.com/user-attachments/assets/b7eb0f6f-8957-4dbc-ab23-e23747719244

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 🔊 التعليق الصوتي للفيديو (اختياري)

فعّله في لوحة التصدير فتُقرأ كل خطوة من الفيديو المُصدَّر بصوت عالٍ، باستخدام مفتاحك الخاص من OpenAI أو ElevenLabs. وإذا كنت قد ضبطت مفتاح OpenAI لأوصاف الذكاء الاصطناعي، فسيعيد Mimik استخدامه (ما لم تكن تلك الأوصاف موجّهة إلى خادم مخصص، فمفتاحه يبقى هناك)، فلا شيء آخر تحتاج إلى التسجيل فيه. وتبقى الخطوات المسرودة على الشاشة حتى ينتهي الصوت، فلا يُقطع شيء، وتُخزَّن المقاطع محليًا فلا يكلّف إعادة تصدير الدليل نفسه شيئًا.

مُعطَّل افتراضيًا: امتلاك المفتاح لا يشغّل السرد أبدًا، بل أنت من يشغّله.

https://github.com/user-attachments/assets/e82132e4-caf1-49db-9077-d6eade210a89

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📤 التصدير بصيغ متعددة

شارك الأدلة بالصيغة التي تناسب سير عملك:

- **فيديو**: شرح مسرود بصيغة mp4/H.264، مع مؤشر يتحرك إلى كل هدف، ويمكن أن يرافقه تعليق صوتي من OpenAI أو ElevenLabs يقرأ كل خطوة بصوت عالٍ، وهو ما يجعل الملف المُصدَّر صالحًا للاستخدام وفق القسم 508 أيضًا
- **GIF**: مقطع قصير متكرر لمحادثة أو تعليق على مشكلة
- **PDF**: جاهز للطباعة، بمقاس A4 عمودي مع فواصل صفحات تلقائية
- **DOCX**: افتحه وتابع تحريره في Word
- **HTML**: ملف مكتفٍ بذاته، شاركه في أي مكان، والصور مضمّنة بترميز base64
- **Markdown**: الصقه في Notion أو GitHub أو المستندات الداخلية أو الويكي
- **ملف Mimik**: الصيغة الوحيدة التي يمكن استيرادها مجددًا، انظر [مشاركة دليل](#-مشاركة-دليل) أدناه

تُولَّد كل الملفات المُصدَّرة على جهازك. ولا شيء منها يمسّ خادمًا.

https://github.com/user-attachments/assets/2a91221b-0f77-484d-9a47-74938a4ee585

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

### 📦 مشاركة دليل

صدّر أي دليل بصيغة **ملف `.mimik`** ليستورده شخص آخر إلى نسخته من Mimik: الخطوات نفسها، ولقطات الشاشة نفسها، ويبقى قابلًا للتحرير ولإعادة التشغيل بميزة «أرشدني». وهو ملف zip عادي: بيان، ولقطات الشاشة، وملف `README.md` حتى يظل الملف مقروءًا كمستند لمن لا يملك Mimik.

ينتقل كملف، فالمشاركة تجري كما تجري مع أي ملف آخر: أرسله بالبريد، أو ضعه في محادثة، أو أودعه في مستودع. لا حساب في الأمر ولا خادم.

ولأن الدليل قد يحمل أكثر مما قصدت إرساله، يقرّر التصدير ما الذي يغادر:

- **تُحرق المناطق المموّهة في البكسلات** قبل كتابة الملف، فلا يبقى لدى المستلم ما يزيل تمويهه.
- **يُحذف النص الذي كتبته في الحقول** من نص الخطوة وعنوانها وروابطها، لا من القيمة المخزّنة وحدها.
- **تُقتطع الروابط إلى عنوان الصفحة** افتراضيًا، فتسقط معاملات الاستعلام التي تحمل رموز الجلسات.

تبقى لقطات الشاشة مُظهِرة كل ما كان على الشاشة حين التُقطت، فاستخدم أداة التمويه لأي شيء حساس التقطته العدسة.

للاستيراد، افتح لوحة التحكم واضغط **استيراد**، أو أفلت ملف `.mimik` في مكتبتك. وسترى ما حذفه المرسِل قبل إضافة أي شيء.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🔐 الخصوصية والتخزين

تعيش الأدلة والخطوات ولقطات الشاشة على جهازك. لا خادم، ولا حساب، ولا قياسات استخدام. ومفاتيح API الخاصة بك (إن أحضرت واحدًا) لا تغادر جهازك أبدًا: تُخزَّن محليًا وتُستخدم لمناداة المزوّد الذي اخترته مباشرة.

إذا كنت تحجب بيانات شخصية قبل مشاركة دليل، فاقرأ أولًا [ما لا يغطيه التمويه الذكي](#-التمويه-الذكي): فهو لا يصل إلى إطارات iframe ولا إلى Shadow DOM ولا إلى النص المرسوم داخل الصور.

أمران اثنان يغادران جهازك، وكلاهما موثّق في [سياسة الخصوصية](https://mimik.westpoint.io/privacy/): تُجلب أيقونات المواقع من خدمة الأيقونات لدى Google، وهو ما يرسل نطاق ذلك الموقع، أما مزايا الذكاء الاصطناعي والسرد الصوتي والتعليق الصوتي للفيديو الاختيارية فترسل نصًا أو صوتًا إلى المزوّد الذي ضبطته، والتعليق الصوتي يرسل نص كل خطوة عند التصدير، وعندما تفعّله أنت فقط.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 🤝 المساهمة

المساهمات بكل أشكالها مُرحَّب بها: بلاغات العلل، وطلبات المزايا، وطلبات السحب، والترجمات.

انظر [CONTRIBUTING.md](../../CONTRIBUTING.md) لإعداد بيئة التطوير وبنية المشروع وإرشادات المساهمين.

<div align="right">

[![Back to top][back-to-top]](#readme-top)

</div>

## 📜 الترخيص

رخصة MIT © [Westpoint](https://github.com/westpoint-io). انظر [LICENSE](../../LICENSE) للتفاصيل.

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
[local-link]: #-الخصوصية-والتخزين

[no-account-shield]: https://img.shields.io/badge/account-not%20required-4F46E5?style=flat-square&labelColor=1E1B4B
[no-account-link]: #-الخصوصية-والتخزين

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
