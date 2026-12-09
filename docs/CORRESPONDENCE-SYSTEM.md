# The Correspondence System — الشرح

*How the pieces fit together, what the schema means, and where the boundaries of
the evidence are. Read this before implementing against `data/`.*

---

## 1. The one-sentence version

Ibn ʿArabī reads the created world as a book written in letters: **28 lunar
mansions**, **29 letters**, **7 heavens**, **7 planets**, **7 days**, and the
**divine Names** are six ways of writing the *same* ordered series, so that at any
moment one can say which Name is disclosing itself, through which letter, in which
mansion, on which day.

---

## 2. The five registers

| Register | Count | Where it comes from | Data file |
|---|---|---|---|
| Divine Names | 28 in the mansion table; 50 *faṣl* in ch. 198 | II.390–392 | `lunar-mansions.json` |
| Lunar mansions | 28 | II.390–392, II.435 | `lunar-mansions.json` |
| Letters | 29 (alif ≠ hamza) | ch. 2, I.100–127 | `letters.json` |
| Heavens / planets | 7 / 7 | II.434–443 | `heavens.json` |
| Days | 7 | I.155–156, I.208–209, II.390 | `seven-days.json` |

Note the deliberate mismatch: **28 mansions, 29 letters**. This is not an error.
The 28-mansion cycle pairs with the 28 letters *of the written alphabet*; the
29th (the alif, counted separately from the hamza) is the letter of the divine
Essence and stands outside the cycle. Any implementation that silently pads one
list to match the other is wrong.

---

## 3. The mansion table (II.390–392)

The primary structure. Each of the 28 *faṣl* reads:

> «الفصل الحادي عشر في الاسم **البديع** وتوجهه على إيجاد **العقل والعقول وهو
> القلم الأعلى** ومن الحروف على **الهمزة** … ومن المنازل على **الشرطين**»

so each row is a four-term equation:

```
divine Name  →  what it brings into being  →  its letter  →  its lunar mansion
```

| # | Mansion | Letter | Divine Name | Brought into being |
|---|---|---|---|---|
| 1 | الشرطان | الهمزة | البديع | العقل والعقول، القلم الأعلى |
| 2 | البطين | الهاء | الباعث | اللوح المحفوظ، النفس الكلية |
| 3 | الثريا | العين | الباطن | الطبيعة وأنفاس العالم |
| 4 | الدبران | الحاء | الآخر | الجوهر الهبابي |
| 5 | الهقعة | الغين | الظاهر | الجسم الكل |
| 6 | الهنعة | الخاء | الحكيم | الشكل |
| 7 | الذراع | القاف | المحيط | العرش |
| 8 | النثرة | الكاف | الشكور | الكرسي والقدمان |
| 9 | الطرف | الجيم | الغني | الفلك الأطلس |
| 10 | الجبهة | الشين | المقدّر | فلك الكواكب الثابتة والجنّات |
| 11 | الزبرة | الياء | الرب | السماء الأولى والبيت المعمور والسدرة وإبراهيم |
| 12 | الصرفة | الضاد | العليم | السماء الثانية وموسى |
| 13 | العوّاء | اللام | القاهر | السماء الثالثة |
| 14 | السماك | النون | النور | السماء الرابعة والشمس وإدريس |
| 15 | الغفر | الراء | المصوّر | السماء الخامسة ويوسف |
| 16 | الزبانى | الطاء | المحصي | السماء السادسة وعيسى |
| 17 | الإكليل | الدال | المتين | السماء الدنيا والقمر وآدم |
| 18 | القلب | التاء | القابض | الأثير وذوات الأذناب |
| 19 | الشولة | الزاي | الحي | ما ظهر في ركن الهواء |
| 20 | النعائم | السين | المحيي | ما ظهر في الماء |
| 21 | البلدة | الصاد | المميت | التراب |
| 22 | سعد الذابح | الظاء | العزيز | المعادن |
| 23 | سعد بلع | الثاء | الرزاق | النبات |
| 24 | سعد السعود | الذال | المذل | الحيوان |
| 25 | سعد الأخبية | الفاء | القوي | الملائكة |
| 26 | فرغ المقدم | الباء | اللطيف | الجن |
| 27 | فرغ المؤخر | الميم | الجامع | الإنسان |
| 28 | بطن الحوت | الواو | رفيع الدرجات | تعيين الرتب والمقامات |

The progression is itself the doctrine: the series descends from pure Intellect
(1) through the cosmic furniture — Throne, Footstool, the spheres — into the four
elements (19–21), then the three kingdoms (22–24), then the three orders of
created intelligent being (25–27), ending with the human as the summary of all of
it (27) and the principle of rank itself (28).

**Mansions 11–17 carry the days**; the rest do not. That asymmetry is in the text,
not an omission.

---

## 4. The seven days (I.155, I.208, II.390)

A *different* cycle from the mansion table, and it must not be conflated with it.

| Day | Planet | Heaven (from earth) | Divine Name | Prophet | Clime | Letter | Mansion |
|---|---|---|---|---|---|---|---|
| الأحد | الشمس | 4 (قلب العالم) | النور | إدريس | 4 | النون | السماك |
| الاثنين | القمر | 1 (الدنيا) | المتين / المبين | آدم | 7 | الدال | الإكليل |
| الثلاثاء | المريخ (الأحمر) | 5 | القاهر | هارون (هرون) | 3 | اللام | العوّاء |
| الأربعاء | عطارد (الكاتب) | 2 | المحصي | عيسى | 6 | الطاء | الزبانى |
| الخميس | المشتري | 6 | العليم | موسى | 2 | الضاد | الصرفة |
| الجمعة | الزهرة | 3 | المصوّر | يوسف | 5 | الراء | الغفر |
| السبت | زحل (كيوان) | 7 | الرب | إبراهيم | 1 | الياء | الزبرة |

Three things to notice:

1. **The week starts on Sunday** (الأحد, "the one/first"), and the day order of the
   planets is *not* the Chaldean astronomical order. It is the order of the
   divine Names disclosing themselves.
2. **The planets and days line up with the mansion table only for mansions 11–17** —
   and there in a different sequence (Zabt/Saturday is mansion 11; Aḥad/Sunday is
   14). The two cycles share four terms but run in different orders. Do not assume
   a single global ordering.
3. **The witness writes the planets in Ibn ʿArabī's own vocabulary** — الأحمر not
   المريخ, الكاتب not عطارد, كيوان not زحل. `data/seven-days.json` keeps both:
   `planet_ar` is the standard astronomical name, `planet_witness_ar` is what the
   text says. The verifier checks the *witness* spelling.

### The sciences of each day

Ibn ʿArabī (I.208–209) gives each day a body of knowledge that becomes available
"in that day and in the hours of its rule":

| Day | Knowledge granted |
|---|---|
| الأحد | الروحانيات، النور والضياء، البرق والشعاع، الأجسام المستنيرة، الحركة المستقيمة، النغمات الفلكية |
| الاثنين | السعادة والشقاء، الأسماء وخواصّها، المدّ والجزر والربو |
| الثلاثاء | تدبير الملك، الحمية والحماية، الجيوش والقتال، القرابين، الهدى والضلال |
| الأربعاء | الأوهام والإلهام والوحي، الرؤيا، الاختراع الصناعي، العطاردية، الكتابة، الزجر والسحر والطلسمات |
| الخميس | النبات والنواميس، أسباب الخير ومكارم الأخلاق، القربات، قبول الأعمال |
| الجمعة | التصوير من حضرة الجمال والأنس، الأحوال |
| السبت | الثبات والتمكين، الدوام والبقاء، مقامات الأبدال |

This is the richest field for the simulator: it is the part where a day is not
merely *labelled* but *grants* something.

---

## 5. The letters (ch. 2)

Chapter 2 gives each letter a **prose schema** with named fields, and this schema —
not a poetic gloss — is what `letters.json` stores:

| Field | Arabic | Meaning |
|---|---|---|
| world | عالمه | which cosmic order the letter belongs to |
| articulation | مخرجه | the point of articulation |
| number | عدده | numerical value, "in the twelve spheres" and "in the seven spheres" |
| simples | بسائطه | the simple letters that compose it |
| sphere | فلكه | its sphere |
| motion | سنى حركة فلكه | the *sunna* of that sphere's motion, in years |
| rank | مرتبته | its degree in the hierarchy |
| authority | ظهور سلطانه | where its rule becomes visible (الجماد، البهائم، الحضرة الإلهية…) |
| nature | طبعه | hot/cold/dry/moist |
| element | عنصره | fire/air/water/earth, and the lesser share |
| motion type | حركته | straight / curved / mixed |
| perfection | كماله | pure or mixed; perfect or deficient; singular or dual; sociable or isolating |

The letters are also grouped into **worlds** (I.100–102), which is the structure a
UI should show first because it is the most legible:

- **العظمة / الجبروت الأعظم**: الهاء، الهمزة
- **الملكوت / العالم الأعلى**: الحاء، الخاء، العين، الغين
- **الجبروت الوسط**: التاء، الثاء، الجيم، الدال، الذال، الراء، الزاي، الظاء،
  الكاف، اللام، النون، الصاد، الضاد، القاف، السين، الشين، الياء
- **الملك والشهادة**: الباء، الميم، الواو
- **الممتزج بين الشهادة والجبروت الوسط**: الفاء
- **الممتزج بين الجبروت الأعظم والملكوت**: الحاء المهملة
- **التي لا تدخل ولا تخرج**: الألف، الياء، الواو المعتلتان

The letters also have a second, social ordering: عامّة، وخاصة، وخاصة الخاصة،
وخلاصة خاصة الخاصة — with **الباء** singled out as the خلاصة.

---

## 6. What is *not* in the text — and must not be faked

This section exists because it is the easiest place to accidentally invent
tradition.

### 6.1 Planetary hours

The user's simulator needs "the current hour". Ibn ʿArabī does **not** supply a
table of 24 planetary hours or a rule for which planet rules hour *n*.

What he does say:

- the planet ruling the **first hour** of a day governs that day, and he attributes
  this to the Babylonians and Egyptians (III.203);
- each day's knowledge is available "in that day and in the hours of its rule"
  (I.208);
- the day belongs to the daytime not the night, and the night "of" a day is the
  night in whose *first hour* that day's rule is established (II.392) — a
  characteristically precise and unusual point;
- Friday contains an hour like Laylat al-Qadr, known only by divine disclosure
  (I.569–570).

That is **not enough** to generate an hour table. The standard diurnal/nocturnal
planetary-hour sequence (Saturn–Jupiter–Mars–Sun–Venus–Mercury–Moon, repeating,
each day starting at its own planet) is **Chaldean/Hellenistic**, inherited through
later Islamic astrological practice. It is a defensible thing to implement — but it
must be labelled as such.

`data/seven-days.json` therefore carries:

```json
"planetary_hours": { "status": "NOT_ATTRIBUTED_TO_IBN_ARABI", ... }
```

and `verify_data.py` **fails the build** if that flag is changed to anything else.
When the UI shows an hour, it must show that provenance beside it.

### 6.2 Mansion ↔ wird pairing

The Awrād collection does not pair its litanies with lunar mansions. The
mansion/letter/Name cycle is in the Futūḥāt; the weekly awrād are in the Awrād
volume. **A pairing of "mansion 14 → this specific wird" would be an invention.**

The honest construction is:

- **textual**: day → planet, prophet, Name, letter, mansion, sciences (all sourced);
- **textual**: mansion → letter, Name, created thing (sourced);
- **selected**: which *wird* the user is offered — a curatorial choice, shown as
  a choice;
- **computed**: the astronomical facts (moon's mansion now, sunrise, hour index) —
  labelled as computation, not tradition.

### 6.3 The day/night boundary

Ibn ʿArabī's rule at II.392 is not the common one:

> «فإن ليلة كل يوم ما هي الليلة التي يكون ذلك اليوم في صبيحتها ولا الليلة التي
> تكون بغروب شمسه في ذلك اليوم… وإنما ليلته التي لذلك اليوم هي في أول ساعة من
> الليل الذي هو حاكم في أول ساعة من النهار»

i.e. a day's night is the night whose first hour governs the first hour of that
day. Combined with "the day belongs to its daytime" (II.392), this means a
simulator must be explicit about which convention it uses for "now". The
repository stores Ibn ʿArabī's rule, and the app must state it rather than quietly
using midnight-to-midnight.

### 6.4 The alif/hamza count

29 letters, 28 mansions. Any UI that shows a 28-letter wheel must explain where the
alif went, or it will misrepresent the doctrine.

---

## 7. Provenance model

Every row in `data/` carries enough to be checked:

```
row → source id (e.g. "FUT-II-390")
    → meta.primary_sources[id] → work + locus
    → sources/futuhat/*.md → verbatim lines + OpenITI line span
    → scripts/fetch_corpus.sh → blob SHA → the public witness
```

Corrections are recorded, not silently applied:

- `divine_name_ar: "المذل"` with `divine_name_witness_ar: "المدل"` — the printed
  witness has a typographical error; both forms are kept and the verifier checks
  the witness form.
- `planet_ar: "المريخ"` with `planet_witness_ar: "الأحمر"` — same principle.
- `conflicts[]` on a day records disagreements *within* the Futūḥāḥ itself (e.g.
  المتين vs المبين for Monday) as open, with no resolution invented.

---

## 8. Design implications for the simulator

1. **Two cycles, not one.** A day wheel (7) and a mansion wheel (28) that share
   four terms but are not the same wheel.
2. **Mansion position is astronomical; mansion *meaning* is textual.** Compute the
   moon's mansion with an ephemeris, then look up the row.
3. **The hour is the weak link.** Display it, label its provenance, and never let
   it silently override the day.
4. **Show the Name.** It is the term that carries the most meaning per character,
   and it is the one thing every row has.
5. **The letters are a graph, not a list** — worlds, ranks, elements and natures
   are all partitions of the 29, and the interesting view is the partition.
6. **Never present a late accretion as Ibn ʿArabī's.** The Awrād volume mixes his
   work with that of later masters; `awrad.json` records attribution per item for
   exactly this reason.
