<!--
  SOURCE INDEX
  What this repository rests on, why each witness was chosen, what it can and
  cannot support, and what is still missing. Read this before trusting any
  table in /data.
-->

# المصادر — Sources

This repository exists to hold *verified, citable* correspondences between the
Arabic letters, the seven days, the seven heavens, the twenty-eight lunar
mansions and the Akbarian litanies (أوراد), together with a schema that a web
simulator can be built on. Nothing in `data/` is asserted without a textual
anchor in `sources/`.

Two questions decide whether a source belongs here:

1. **Is it the actual text?** Not a summary, not a blog post, not a modern
   paraphrase.
2. **Can a reader check us?** A stable link, a page or line locus, and — where
   the text is public domain — a verbatim extract in this folder.

Everything else is a *lead*, filed under "Not yet collated" at the bottom.

---

## 1. الفتوحات المكية — the primary witness

| | |
|---|---|
| Author | محيي الدين محمد بن علي بن محمد بن العربي الطائي الحاتمي (560–638 AH / 1165–1240 CE) |
| Work | الفتوحات المكية في معرفة الأسرار الملكية — 560 بابًا in 4 volumes |
| Witness used | OpenITI release, file `0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1` |
| Size | 17,313,883 bytes, 139,074 lines |
| Repository | <https://github.com/OpenITI/RELEASE> |
| Path | `data/0638IbnCarabi/0638IbnCarabi.FutuhatMakkiyya/0638IbnCarabi.FutuhatMakkiyya.JK009237-ara1` |
| Blob SHA-1 | `cc2782fd8f9a7855675f253e1cbc53509d7628fc` |
| Rights | **Public domain** — author died 638 AH / 1240 CE |
| Second witness in the same repo | `…Shia004687Vols-ara1` (16.1 MB) — useful for collation |

### What the file actually is

OpenITI mARkdown, not plain text:

- `#` begins a structural line (a chapter heading, a verse, a section).
- `~~` continues the previous structural line (soft wrap).
- `PageV01P045`-style markers record the printed page — 2,627 of them.
- `msNNNN` markers record manuscript/edition folio breaks.
- `^ ( … ) ^` wraps Quranic quotations; `[ الكهف : 65 ]` follows as the citation.
- `[ & ]` marks the ṣallā Allāhu ʿalayhi wa-sallam formula.

These markers are what make the text *usable*: without `PageV…` there would be no
way to cite a printed page, and without `#` there would be no chapter boundaries.

### Structure of the book, as recovered from the text itself

The book has its own table of contents in lines 430–1455 of the witness. It was
parsed rather than retyped:

- **560 chapters**, each with a title of the form `# ( الباب … ) : في معرفة …`
- the TOC is complete and strictly increasing: 1 → 560, no gaps
- the body repeats each heading, but with transcription damage

Two findings worth recording, because they affect any future work:

1. **Arabic ordinal numbers in the body are frequently garbled** — `الباب التسع
   ومائة` for 109, `الباب الأحد والسبعون وثلثماثة` for 371, `الموفي` for `الموفى`.
   A naive parse of the body yields only 535 of 560 chapters, with misnumbered
   duplicates. The reliable route is: take the *sequence* from the TOC, then
   locate each chapter in the body by longest-increasing-subsequence matching on
   the parsed numbers, and fall back to a neighbouring heading for the 21
   chapters whose numeral is unreadable.
2. The body additionally contains running-head fragments merged into chapter
   lines (e.g. `# ( الباب الرابع عشر ms0015 )`), so page markers must be stripped
   before parsing headings.

`scripts/extract_futuhat.py` encodes the line ranges that were established this
way; each range is quoted in the extract's header.

### Chapters that matter for this project

| Chapter | Locus | Why it matters |
|---|---|---|
| **2** | I.100–127 | مراتب الحروف — the 29 letters one by one, each with its world, element, nature, sphere, rank, motion. **The core of `data/letters.json`.** |
| **16** | I.208–209 | الأبدال السبعة: each day's planet, prophet, clime and the sciences it grants. **Core of `data/seven-days.json`.** |
| **61** | I.370–371 | Refers the reader to *al-Tanazzulāt al-Mawṣiliyya* for the day-by-day detail, and states that the days are the days of the divine Names. |
| **198** | II.390–478 | الأسماء الإلهية: 50 *faṣl*, of which 11–38 bind each divine Name to a created thing, a letter and a lunar mansion. **Core of `data/lunar-mansions.json` and `data/heavens.json`.** |
| — | I.569–570 | Why Friday is the best day, and the "hour" of Friday likened to Laylat al-Qadr. |
| — | III.203 | The claim that the planet ruling the first hour rules the day, attributed to the Babylonians and Egyptians. |

### A caution the text itself supplies

Ibn ʿArabī distinguishes two different kinds of link, and the difference matters
for a simulator (II.435):

> «فأما وجود الحروف المذكورة في كل سماء فلتلك السماء أثر في وجودها، وأما قولنا
> أن لها من المنازل الصرفة… فلسنا نريد أن لها أثرًا في وجود المنزلة كما أردنا
> بالحرف، وإنما أُريد بذلك أن هذا الكوكب الخاص بهذا الفلك أول ما أوجده الله
> وتحرّك أوجده في المنزلة التي نذكرها له بعينها، فهي منزلة سعده حيث ظهر فيها
> وجوده.»

That is: a heaven has a real causal share in **its letter**, but its relation to
**its mansion** is only "the place where that planet was first set in motion".
Anyone computing "the mansion of the hour" must not present the mansion link as
though it carried the same weight as the letter link.

---

## 2. مجموعة أحزاب وأوراد الشيخ الأكبر — the litany witness

Fully described in [`awrad/README.md`](awrad/README.md), including OCR quality,
the verified table of contents, and the attribution problem (much of the volume
is by later hands). Summary:

| | |
|---|---|
| Compiled by | الشيخ خواجة أحمد ضياء الدين أفندي الكمشخانوي |
| Edited by | الشيخ الدكتور عاصم إبراهيم الكيالي الحسيني الشاذلي الدرقاوي |
| Extent | 365 pp. |
| Scan + OCR | <https://archive.org/details/awrad-ibn-arabi> |
| Rights | 20th/21st-century printed edition — **not** public domain |
| Status here | bibliographic record + verified index only; litany bodies **not** vendored |

---

## 3. Why the awrād text is not vendored, but the Futūḥāt is

The user asked for the PDFs themselves to be put in the repository. That is not
done, deliberately, and the reason is legal rather than technical:

- **The Futūḥāt is public domain.** Ibn ʿArabī died in 638 AH. A public-domain
  work may be reproduced freely; the only thing to respect is the *witness*
  (whether the transcription is accurate), which is why every extract records
  its line span and blob SHA.
- **The Awrād volume is not.** The Kayyālī edition is a modern printed book with
  an editor's apparatus. Reproducing its 365 pages in a public repository would
  redistribute someone else's edition. What *is* legitimate — and what is done
  here — is to describe it, link to it, index its contents, quote a few lines for
  identification, and require a reader to consult the book itself.
- Where the distinction is unclear, the repository quotes a short passage for
  identification and links out, rather than copying.

Large witnesses are also **fetched, not cloned**: `.corpus-cache/` is git-ignored
and `scripts/fetch_corpus.sh` rebuilds it. A 17 MB text file is better downloaded
than versioned.

---

## 4. Secondary literature worth consulting

These are cited as scholarship, not as sources of the text. None of them is
vendored.

| Work | Use |
|---|---|
| محمود محمود الغراب، *الفتوحات المكية* (تحقيق) | the critical Arabic edition; consult for variant readings where the OpenITI text is damaged |
| عثمان يحيى، *تاريخ التأليف* / *فهرس مؤلفات ابن عربي* | the standard bibliography of Ibn ʿArabī's works; needed to judge attribution |
| Claude Addas, *Quest for the Red Sulphur* | biography; clarifies the 638 AH date and the Damascus period |
| Michel Chodkiewicz, *Seal of the Saints* | the hierarchy of the *abdāl*, *aqṭāb* and the *quṭb* that chapter 16 presupposes |
| William C. Chittick, *The Sufi Path of Knowledge* | the most reliable English mapping of Ibn ʿArabī's cosmology onto the Names |
| James W. Morris, "Ibn ʿArabī's 'Short Course' on the Seven Days of the Week" | directly on the day/planet/prophet scheme |
| Pablo Beneito, "The Night of Power and its Timing" (*MIAS Journal* XXVII, 2000) | the 28-day / 28-letter / 28-Name cycle |
| *Journal of the Muhyiddin Ibn Arabi Society* (MIAS) | the main venue for technical work on exactly these tables |
| <https://www.smad.ir> / the Single Monad Model site | Stephen Hirtenstein's tabulation of II.456–458 — useful cross-check, but **secondary**: verify against the text before use |

---

## 5. Not yet collated — leads, not sources

Recorded so that a later session does not have to rediscover them. **None of
these has been read into `data/` and none should be cited as if it had been.**

| Item | Where | Note |
|---|---|---|
| أوراد الأيام السبعة والليالي السبع | quranicthought.com item 53621 (audio + PDF) | attributed booklet, weekly awrād; unmatched to the Kayyālī text |
| أوراد ابن عربي (أوراد السبوع) | Dār al-Kutub al-Qaṭariyya, ms. 2/1/0213 | manuscript; incipit `بسم الله فاتح الوجود…`; same hand as ms. 1066 |
| التنزلات الموصلية | printed editions exist | Ibn ʿArabī himself points here (I.370–371) for the day-detail; would strengthen `seven-days.json` |
| كتاب الشأن | lost/uncertain | cited by Ibn ʿArabī at II.392 for the day/night rule; no witness located |
| كتاب المبادي والغايات | cited at I.100 | Ibn ʿArabī defers letter detail here |
| Futūḥāt ch. 198 complete | II.390–478 | only the mansion/heaven sections are extracted; the rest of the 50 *faṣl* is uncollated |
| Futūḥāt ch. 2 complete | I.100–127 | letter schemas extracted; the long preliminary on letter-classification is only partly extracted |

---

## 6. How to rebuild everything

```bash
./scripts/fetch_corpus.sh          # download the Futūḥāt witness into .corpus-cache/
python3 scripts/extract_futuhat.py # regenerate sources/futuhat/*.md
python3 scripts/verify_data.py     # check every row in data/ against the extracts
./scripts/verify.sh                # everything, including the extract freshness check
```

If `verify_data.py` and the extracts disagree, the **extract wins** — the data is
edited until it matches the text, never the reverse.
