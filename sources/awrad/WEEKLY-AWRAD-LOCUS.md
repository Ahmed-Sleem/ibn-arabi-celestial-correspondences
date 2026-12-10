# الأوراد الأسبوعية — transcription workbench

**Status: LOCATED AND MAPPED, NOT YET TRANSCRIBED.** This file records exactly where
the text is, what the OCR can and cannot give, and the method for turning it into
verified text. It does not contain the litanies, because transcribing them from
damaged OCR would be fabrication.

---

## 1. The breakthrough this session

Session 1 recorded the weekly awrād as blocked: the Kayyālī scan on archive.org
(`awrad-ibn-arabi`) has OCR of pp. 72–95 that is unusable — it renders as word
salad.

That block is now lifted. A **second digitization of the same edition** exists:

| | |
|---|---|
| Identifier | `13_20190907` |
| URL | <https://archive.org/details/13_20190907> |
| Title | مجموع أحزاب وأوراد الشيخ الأكبر ابن عربي |
| Uploader | مكتبة الروائع الجديدة, 2019-09-07 |
| Text file | `13_djvu.txt`, 1,003,862 bytes, 71 chunks |
| OCR | tesseract 5.3.0 (`-l ara`), word confidence spread showing a substantial high-confidence tail |

Its OCR is **readable**. On the sections sampled it gives continuous, mostly
recoverable Arabic with full tashkīl — a completely different quality class from the
first scan.

### 1.1 What was actually read this session

| Region | Chunk | What it contains | Condition |
|---|---|---|---|
| pp. 68–71 | 12 | end of the material before the weekly section; the page numbers `٧٠`, `٧١` are legible | good |
| pp. 72–75 | 13 | **the weekly section begins**: p. 72 carries the closing of the preceding ḥizb; p. 73 has the opening *ṣalāt* «وصلَّى الله على الأول في الإيجاد…» followed by the first supplication «أسألكَ اللَّهُمَّ فيمًا سألتك…» | good |
| pp. 76–82 | 14 | a very long *ṣalāt* enumerating the prophets and the angels, «اللَّهُمّ صل على مُحَمَّدٍ سيدٍ …» | good |
| pp. 85–92 | 16 | a separate long wird: «اللَّهُمّ صل على نورك الأعلى…» with an extended «فصل», ending «وسلامٌ على المرسلين والحمد لله رب العالمين» | good |
| pp. 83–90 | 15 | the prophets one by one (إسحاق، يعقوب، يوسف، شعيب، هارون، داود، سليمان، أيوب، يونس، إلياس، عيسى، خالد بن سنان) then the angels (جبريل، إسرافيل، ميكائيل، رضوان) | good |

So the weekly section is **not** a short litany per day. Its structure is:

1. a long opening *ṣalāt* on the Prophet;
2. a **prophetic roll-call** — one *ṣalāt* for each prophet, in order;
3. an **angelic roll-call** — one *ṣalāt* for each archangel;
4. then the day-specific supplications proper.

That structural finding matters for the app: a "weekly wird" screen that shows one
short text per day would misrepresent the book.

---

## 2. What is still unknown — and must not be guessed

1. **Where each day's supplication starts.** The day headings (`السبت`, `الأحد`, …)
   were not yet located in chunks 13–15. The narrative runs continuously; the OCR
   does not preserve headings as lines.
2. **Whether the weekly section is keyed to days at all**, or is a continuous
   sequence of litanies the reciter distributes across the week. The table of
   contents says «الأوراد الأسبوعية» but the body read so far does not yet show a
   per-day heading.
3. **How the section ends** and where «أوراد ليالي أسبوعية — الكبريت الأحمر» begins.
   Chunk 16 shows a *different* long wird addressed «اللَّهُمّ صل على نورك الأعلى
   ونورك الأغلى…», which is not the prophetic roll-call — so the section contains
   several distinct litanies, not one continuous composition. How they are labelled,
   and whether the labels name days, is still unknown.
4. **Whether this edition's weekly section matches the Qatari manuscript**
   (Dār al-Kutub al-Qaṭariyya, ms. 2/1/0213, «أوراد السبوع»). A manuscript control is
   how a transcription gets verified rather than merely plausible.

---

## 3. Method for the transcription (agreed, not yet executed)

For each wird:

1. **Read from the image, not the OCR.** Page images:
   `https://archive.org/download/13_20190907/13_jp2.zip` (140 MB, 367 pages) — or the
   per-page JPEG derivatives via the BookReader.
2. **Draft** into `sources/awrad/transcription/NN-<page>.md` with YAML front matter:
   `page`, `region`, `confidence` (`high` / `medium` / `low` per line where needed).
3. **Cross-check** every Qurʾānic quotation against a digital Qurʾān — these are the
   only strings that can be verified mechanically, and they are also the easiest to
   corrupt.
4. **Second reader pass.** Any word marked `low` that is not a Qurʾānic quotation
   stays marked; it does not get "corrected" by guesswork.
5. **Promote** to `data/awrad.json` with `status: "transcribed"` and
   `verified_text: true` **only** after steps 1–4. Until then the entry stays
   `text_location_known`.

### 3.1 Acceptance test

`verify.sh` should be able to assert:

- every item with `verified_text: true` has a file under `sources/awrad/transcription/`;
- that file's front matter names a page range;
- that page range lies inside the section the table of contents gives;
- the text is non-empty and contains no `[?]`/`…` placeholders in a `high`
  confidence block.

That check does not exist yet — it is the natural next step after the first wird is
typed, and writing it before the text exists would be premature.

---

## 4. Rights

The Kayyālī edition is a modern typeset print; the *composition* is 20th–21st
century. The 1299 AH lithograph (`1299_20221213`) of «أوراد ليالي وأيام الأسبوع» is
public domain but its OCR is unusable.

Therefore:

- **Do not redistribute pages of the Kayyālī edition.**
- A transcription of the *litany text itself* (which is classical, attributed to a
  7th/13th-century author) is defensible; the editor's framing, notes and
  vocalisation choices are not ours to republish wholesale.
- Record this decision per item in `data/awrad.json`, and keep the worked examples
  limited to what a citation requires.

---

## 5. The public-domain fallback, recorded

If the Kayyālī transcription proves too uncertain, the 1299 AH lithograph is the
rights-clean alternative:

| | |
|---|---|
| Identifier | `1299_20221213` |
| Title | أوراد ليالي وأيام الأسبوع للشيخ الأكبر ط 1299 هـ |
| PDF | 5,459,608 bytes |
| JPEG 2000 | `…_jp2.zip`, 301,987 bytes |
| OCR | `hocr` only, effectively unusable |

It would have to be typed entirely from images, with no OCR starting point. Slower,
but unimpeachable.

---

## 6. Next action

Locate the per-day headings in chunks 16–20 of `13_djvu.txt`. That is a bounded,
mechanical task: fetch the chunk, search for `السبت`, `الأحد`, `الاثنين`,
`الثلاثاء`, `الأربعاء`, `الخميس`, `الجمعة` as standalone lines. When those are
known, the seven transcriptions can begin.
