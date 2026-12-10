# Status — do we have everything?

A blunt completeness matrix. **Read the last column**: three of the five columns
are full, one is half full, and one is empty. The empty one is the one the
simulator most needs.

---

## 1. The five registers the simulator needs

| Register | Have it? | Where | What is missing |
|---|---|---|---|
| **Days** — الأيام | ✅ **complete** | `data/seven-days.json` | nothing structural. Two intra-text conflicts are preserved deliberately. |
| **Planets / heavens** — الأفلاك والسماوات | ✅ **complete** | `data/heavens.json` | nothing structural. Both heaven-numbering conventions recorded. |
| **Letters** — الحروف | ✅ **complete (29)** | `data/letters.json` | taxonomy complete; the *discursive* commentary on each letter is only partly extracted (G-108/G-109). |
| **Mansions** — المنازل | ✅ **complete (28)** | `data/lunar-mansions.json` | the 28 rows are full. Only 7 mansions carry a `day_ar`, because the text only assigns days to those 7. |
| **Hours** — الساعات | ❌ **not in the source** | — | **There is no hour table in Ibn ʿArabī.** See §3. |

## 2. The texts

| Text | Have it? | State |
|---|---|---|
| *Futūḥāt*, ch. 2 (letters) | ✅ verbatim | 29 letter entries, 46.7k chars, `sources/futuhat/futuhat-ch02-letters.md` |
| *Futūḥāt*, chs. 16 + 61 (days) | ✅ verbatim | plus the Friday-hour passage, 27k chars total |
| *Futūḥāt*, ch. 198 (mansions + heavens) | ✅ verbatim, **partly** | 43k chars; ~15 of ~50 *faṣl* extracted |
| **Awrād — weekly litanies** | ❌ **not transcribed** | `index_only` / `text_location_known`. The OCR is unusable; the bodies need page-by-page work. **This is the blocking gap.** |
| **Awrād — nightly litanies (الكبريت الأحمر)** | ❌ not transcribed | same |
| Ḥizabs (الدور الأعلى، اعتصام، جهل نام) | ❌ index only | titles and page positions known |
| 3 occasional supplications (travel, marriage, Maʿrūf al-Karkhī) | ✅ verified passages | short quotations with page loci |

## 3. Times — the honest answer

The user asked for "all the times". Three different things are called "time" here,
and they have three different epistemic statuses:

| Kind of time | Status | Why |
|---|---|---|
| **Day of the week** → planet, prophet, Name, letter, mansion, sciences | ✅ **sourced** | *Futūḥāt* I.155, I.208, II.390, II.445 |
| **One hour of Friday** "like Laylat al-Qadr" | ✅ **sourced as a statement** | I.569–570 — but it is unknowable by calculation, only by disclosure. It cannot be computed, and the app must not pretend to. |
| **The 24 planetary hours** | ⚠️ **computable, but not Akbarian** | Ibn ʿArabī says the planet ruling the first hour rules the day (attributing this to the Babylonians and Egyptians, III.203) and gives a subtle day/night rule (II.392). He never gives the cycle. The cycle is Chaldean/Hellenistic. |
| **The lunar mansion *now*** | ⚠️ **astronomy, not tradition** | computable from the moon's ecliptic longitude; the *names and order* are textual, the *division* is not. |

So: the app can show a live hour and a live mansion, but both must be labelled as
computation resting on non-Akbarian foundations. `data/seven-days.json` carries
`planetary_hours.status = NOT_ATTRIBUTED_TO_IBN_ARABI`, and **both**
`verify_data.py` and `schema/seven-days.schema.json` fail if that changes.

## 4. Coverage inside the registers

| Dataset | Rows | Fields filled |
|---|---|---|
| days | 7 | all but `angel_of_clime_note` (1/7 — the text names one angel only) |
| mansions | 28 | `n`, name, letter, Name, created thing: 28/28. `day_ar`: 7/28 (as in the text). `aliases`: 15/28 |
| letters | 29 | identity 29/29; `element_ar` 25/29, `nature_ar` 22/29, `world_ar` 28/29 — **left null where the text does not state it** |
| heavens | 7 + 16 layers | complete |
| awrad | 9 items | 3 with verified text, 1 with a known location, 5 index-only |

The nulls in `letters.json` are deliberate. Filling them would be invention, and
`docs/CORRESPONDENCE-SYSTEM.md` §6 explains why that matters more than completeness.

## 5. Sessions of sciences per day

Ibn ʿArabī lists the sciences each day grants. Extracted: 8, 3, 6, 8, 4, 2, 3 for
Sunday→Saturday. The lists are as long as the text makes them; Monday's and
Friday's are short because the text is short there, not because extraction stopped.

## 6. Verdict

- **The structure: yes, complete, and now deployed.** A working static page reads
  `data/` and resolves the current moment; see `docs/STATIC-APP.md`.
- **The structure: yes, complete.** 7 + 7 + 28 + 29 + 16 rows, every one anchored.
- **The texts: the Futūḥāt half is here; the Awrād half is not.**
- **The times: the day is sourced, the hour is not, and the honest move is to say so
  in the interface.**

What is needed next, in order: the weekly awrād (blocking), the remaining *faṣl* of
ch. 198, and a decision on how the app labels computed time.
