<!--
  SOURCE NOTE — the Awrād collection
  This file is a *bibliographic description plus verified index*, not a text dump.
  Bulk verbatim copying of a 1990s–2000s printed edition is deliberately avoided
  (see sources/README.md, "Why the awrād text is not vendored"). Short quotations
  only, for identification and citation.
-->

# مجموعة أحزاب وأوراد الشيخ الأكبر محيي الدين بن عربي

**Full title:** مجموعة أحزاب وأوراد الشيخ الأكبر محيي الدين محمد بن عربي الحاتمي قدّس سرّه، المتوفى سنة 638 هجرية
**Compiled by:** الشيخ خواجة أحمد ضياء الدين أفندي الكمشخانوي
**Edited / vocalised by:** الشيخ الدكتور عاصم إبراهيم الكيالي الحسيني الشاذلي الدرقاوي
**Extent:** 365 pp.
**OpenITI-style author id:** 0638IbnCarabi (d. 638 AH)

## Where the witness is

| What | Link |
|---|---|
| Scan + OCR (Internet Archive) | <https://archive.org/details/awrad-ibn-arabi> |
| Plain OCR text (66 chunks) | <https://archive.org/download/awrad-ibn-arabi/awrad-ibn-arabi_djvu.txt> |
| Page images (JP2 zip) | `https://archive.org/download/awrad-ibn-arabi/awrad-ibn-arabi_jp2.zip` |
| PDF | `https://archive.org/download/awrad-ibn-arabi/awrad-ibn-arabi.pdf` |

Metadata of that item: 365 pages, 300 ppi, tesseract-5.3 OCR, `ocr_detected_lang: ar`,
confidence 1.0 at the *script* level only — the *text* quality is poor (see below).

## OCR quality assessment — read this before trusting anything

The OCR is **unusable for the body text** without collation against the page images.
Observed failure modes:

1. Quranic quotations are rendered as noise (`#ّنَ حَآجوَكَ فَقَلَ أَندتُ مَجهِىَ ينه`).
2. Diacritics are shredded and letters are dropped mid-word.
3. Page furniture bleeds into the text: running heads like
   `مجموعة أحزاب وأوراد الشيخ الأكبر بن عربي 27` appear inside the body.
4. Long stretches are simply skipped (`0000000000`, `|||||||||`).
5. Footnotes interleave with the text.

**What *is* trustworthy in the OCR:** headings, the table of contents, and page numbers.
That is exactly what the registry in `data/awrad.json` relies on. Do not extend it to
the litany bodies until each page has been checked against the image.

## Verified table of contents (طبعة الكيالي، ص365)

Transcribed from the book's own index page (final OCR chunk). Where the OCR is
uncertain the uncertainty is flagged rather than guessed.

| # | Section (as printed) | Kind | Notes |
|---|---|---|---|
| 1 | تقديم | front matter | editor's introduction |
| 2 | ترجمة جامع الكتاب الشيخ أحمد ضياء الدين الكمشخانوي | biography | |
| 3 | ترجمة الشيخ محيي الدين بن عربي كما ورد في كتاب شمس المغرب | biography | al-ʿArabī's life per *Shams al-Maghrib* |
| 4 | عقيدة الشيخ الأكبر محيي الدين محمد بن عربي قدّس سرّه | creed | the Futūḥāt creed, printed pp. 15–19 |
| 5 | حزب الدور الأعلى للشيخ الأكبر قدّس سرّه | ḥizb | **text not extracted** |
| 6 | اعتصام الدور الأعلى للشيخ الأكبر | ḥizb | **text not extracted** |
| 7 | الأوراد الأسبوعية محيي الدين بن عربي | weekly awrād | starts p. 72 («الورد الأول»); **bodies not extracted** |
| 8 | أوراد ليالي أسبوعية يقال له الكبريت الأحمر للشيخ الأكبر محيي الدين بن عربي | nightly awrād | **text not extracted** |
| 9 | حزب دعاء جهل نام، يعني أسماء أربعين لدفع يأجوج ومأجوج | ḥizb / asmāʾ | **text not extracted** |
| 10 | صلاة القطب لمحيي الدين بن عربي قدّس سرّه | ṣalāt | **text not extracted** |
| 11 | صلوات السلطان محمود بن أمير سبكتكين الغزنوي | ṣalawāt | not by Ibn ʿArabī |
| 12 | صلاة منسوبة لبعض الأكابر لا يُعلم مُنشئها وهي مقبولة | ṣalāt | anonymous |
| 13 | [several further ṣalawāt: زبدة الصلوات، صلوات القطب خالد المجددي، صلوات ابن الدرديري، صلوات النابلسي، …] | ṣalawāt | OCR partially illegible |
| 14 | دعوات آدم عليه السلام | duʿāʾ | |
| 15 | تسبيحات الأنبياء عليهم السلام | tasbīḥāt | prophets' tasbīḥāt |
| 16 | هذه الدعوات بالاسم الأعظم على اختلاف الروايات — من قرأها فقد قرأ الاسم الأعظم | duʿāʾ | |
| 17 | فصل في دعوات الوضوء والخلاء والصلاة | duʿāʾ | |
| 18 | فصل في الدعوات التي يقرأ عند النوم والليل | duʿāʾ | |
| 19 | أرقى … / المحرّمات … (OCR uncertain) | duʿāʾ | titles partly illegible |

## Localised, verified passages in the OCR

These three were read directly from the OCR text and are usable as anchors:

- **pp. 354–355** — travel prayers: `فإذا ركب فرساً يقرأ هذا الدعاء` …
  `فإذا ركب البحر يقرأ هذا` … `إذا نزل منزلاً يقرأ هذا الدعاء` …
  `إذا قرب قرية أو بلدة` … `فإذا دخل فى القرية أو البلدة يقول` …
  `إذا دخل فى بيته` / `وإذا خرج من بيته` / `إذا خاف فى الليل`.
- **p. 360** — `دعاء خطبة النكاح ووفت الزفاف`.
- **p. 361** — `دعاء معروف الكرخى من قرأه كفاه الله الدنيا والآخرة`.
- **p. 362** — a long protective ḥizb beginning `بسم الله الرحمن الرحيم … حسبي الله…`
  and closing with the *Āyat al-Ḥifẓ* material.

## The weekly awrād — what is actually known

This is the section the simulator needs most, so its status matters:

- The book has a section headed **«الأوراد الأسبوعية»** attributed to Ibn ʿArabī
  (# 7 above), and a companion **«أوراد ليالي أسبوعية … الكبريت الأحمر»** (# 8).
- The weekly section begins at **p. 72** with **«الورد الأول»**.
- Each wird is a constructed prayer in rhymed, rhythmic Arabic, addressed to God
  through the divine Names, with a closing *ṣalāt* on the Prophet.
- **The bodies have not been collated.** The OCR of pp. 72–95 is among the worst in
  the file. Before any of this text is put in front of a user it must be typed from
  the page images by hand.

## Separate, independently attested weekly material

There are two other witnesses for weekly litany practice that are *not* this book and
should be kept conceptually separate:

1. **أوراد الأيام السبعة والليالي السبع** — attributed to Ibn ʿArabī, circulated as a
   standalone booklet (e.g. quranicthought.com item 53621 carries an audio + PDF).
   Not yet collated.
2. **أوراد ابن عربي (أوراد السبوع)** — a manuscript in Dār al-Kutub al-Qaṭariyya,
   ms. no. 2/1/0213, incipit: `بسم الله فاتح الوجود والحمد لله مظهر كل موجود`,
   explicit: `لا إله إلا أنت سبحانك إني كنت من الظالمين…`. The catalogue note observes
   that the hand is the same as the preceding manuscript (1066).
   Seen at <https://ketabpedia.com/تحميل/أوراد-ابن-عربي-أوراد-السبوع/>.

The existence of the Qatari manuscript is useful: it lets a future collation compare a
manuscript line against the printed Kayyālī edition rather than trusting print alone.

## Attribution caution (important for the app)

The compiler is **al-Kamshakhānawī** (a Naqshbandī shaykh), and the edition is
**al-Kayyālī**'s. The volume gathers material of very different provenance:

- texts genuinely by Ibn ʿArabī (e.g. the creed from the Futūḥāt);
- ḥizabs transmitted in the Akbarian lineage but not traceable to his hand;
- prayers by other masters (al-Ghaznawī, Khālid al-Mujaddidī, al-Nābulusī, Ibn al-Dardīr);
- generic prophetic *duʿāʾ*.

`data/awrad.json` records an `attribution` and `attribution_basis` per item so the
interface can show *whose* prayer the reader is looking at. Nothing in this repository
should present a late accretion as Ibn ʿArabī's own words.
