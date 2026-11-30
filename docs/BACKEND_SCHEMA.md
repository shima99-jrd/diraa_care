# DIRAA CARE: Data Model (BACKEND_SCHEMA)

> **PRD update needed (owner action).** The Omantel template PRD still says "no backend" (§5.1, §7.1). This document supersedes that. The PRD has not been edited.

Data lives in three places: **Postgres** (master rules, review log, opt-in feedback, usage counts), **bundled JSON** in the client (fallback and demo), and **`localStorage`** (the user's profile). Nothing about a user's health, and no photo, is ever stored server-side.

**Rules data source:** `docs/RULES_SOURCE.md` is the only source for `data/rules.json`. Nothing is added beyond it.

## 1. Vocabulary

- **Evidence level** (what the science says): `Established` | `Limited or conflicting` | `Not reviewed` | `Not applicable`.
- **Basis** (why the rule exists): `medical_evidence` | `label_ambiguity`. `Not applicable` evidence level is allowed **only** when basis is `label_ambiguity`.
- **Review status** (whether a specialist checked our rule): `draft` | `reviewed`. Separate from evidence level.
- **Grade** (what the app shows on a match): `alert` | `uncertain`. "Nothing found" is not a rule; it is the absence of a match.

## 2. Initial rules data (all draft)

The authoritative data is **`data/rules.json`** (schema version 4, validated by `src/engine/schema.ts`). It contains exactly the rules in `docs/RULES_SOURCE.md`: fava / broad bean, unspecified legume ingredient, chickpea. Pea protein, lentil, soy lecithin and peanut are **not** flagged; henna has no rule. All rules are `draft`. **All Arabic variants and exclusions have `needs_native_review: true`.** Explanations are `"to be supplied by founder"`. Excerpt (fava):

```json
{
  "id": "g6pd-fava",
  "condition": "g6pd",
  "ingredient_en": "Fava / broad bean",
  "ingredient_ar": null,
  "grade": "alert",
  "basis": "medical_evidence",
  "variants": [
    { "text": "fava", "lang": "en" },
    { "text": "فول", "lang": "ar", "needs_native_review": true, "unknown_follower": "uncertain" },
    { "text": "فول عريض", "lang": "ar", "needs_native_review": true }
  ],
  "exclusions": [
    { "text": "فول سوداني", "lang": "ar", "needs_native_review": true },
    { "text": "فول الصويا", "lang": "ar", "needs_native_review": true },
    { "text": "فول صويا", "lang": "ar", "needs_native_review": true }
  ],
  "evidence_level": "Established",
  "explanation_en": "Fava (broad) beans are a well-established trigger of red blood cell breakdown in people with G6PD deficiency.",
  "explanation_ar": "يُعد الفول (الفول العريض والباقلاء) من المحفزات المعروفة لتكسّر خلايا الدم الحمراء لدى المصابين بنقص إنزيم G6PD.",
  "uncertain_reason_en": "to be supplied by founder",
  "uncertain_reason_ar": "to be supplied by founder",
  "source_name": "MedlinePlus",
  "source_url": null,
  "review_status": "draft",
  "reviewer_name": null,
  "review_date": null
}
```

Changes in schema version 4 (founder decisions):
- **`exclusions`**: phrases that must not count as a match (Arabic peanut and soybean: فول سوداني, فول الصويا, فول صويا). Prefix forms (ال, ب, و, ل) are handled by normalisation, not listed.
- **`unknown_follower: "uncertain"`** on a variant: if that wording is followed by another word the rules do not know, the match becomes Uncertain. Used for bare "فول". A rule using it needs `uncertain_reason_en/ar`.
- **Legume reason text** (stored in the rule, not in components): EN "The label doesn't say which legume this is, so we can't tell whether it contains fava." AR (draft, needs native review) "لا تذكر العبوة نوع البقوليات، لذلك لا نستطيع معرفة ما إذا كانت تحتوي على الفول."
- **Source "None (a limit of the label, not a medical claim)"** is allowed only when `basis = label_ambiguity` (schema test).
- `ingredient_ar` is null (no Arabic display name in the founder's source); the UI shows the matched wording.
### Field rules

| Field | Rule |
| --- | --- |
| `id` | Unique, stable string. |
| `grade` | `alert` or `uncertain`. |
| `basis` | `medical_evidence` or `label_ambiguity`. |
| `variants` | At least one. Each has `text`, `lang` (`en`/`ar`), optional `needs_native_review` (required `true` for every `ar` variant while draft), optional `unknown_follower`. |
| `exclusions` | Array (may be empty). Same shape as a variant without `unknown_follower`. Arabic ones need `needs_native_review` while draft. |
| `evidence_level` | One of the four values. `Not applicable` only with `basis = label_ambiguity`. |
| `explanation_en/ar` | Reviewed text shown on the result. `"to be supplied by founder"` allowed only while `review_status = draft`. |
| `uncertain_reason_en/ar` | Required when `grade = uncertain`. |
| `source_name` | Required, non-empty. `source_url` may be null (UI shows "Link to be supplied"). |
| `review_status` | `draft` or `reviewed`. |
| `reviewer_name`, `review_date` | Required when `reviewed`; null when `draft`. |

### Validation (Zod on client, server and in tests; DB constraints as backup)

- Every rule has non-empty `source_name`, valid `evidence_level`, `basis`, `review_status` (safety rule 4).
- **Schema test: the `None (...)` source is rejected unless `basis = label_ambiguity`.**
- **Schema test: `Not applicable` is rejected unless `basis = label_ambiguity`; and `basis = medical_evidence` rules cannot use `Not applicable`.**
- `reviewed` requires `reviewer_name` and `review_date`.
- `uncertain` requires both uncertain reasons.
- A variant text must not appear under two rules with different grades.
- **Data test: `data/rules.json` contains exactly the three rules in `docs/RULES_SOURCE.md` with exactly the wordings listed there** (no extras, no rules for pea protein, lentil, soy lecithin, peanut or henna).
- No string in the data contains "safe" or Arabic equivalents.
- A draft badge shows while any rule used in a result, or the table, is `draft`.

## 3. Postgres tables (Phase 4)

```sql
sources (
  id            serial primary key,
  name          text not null,
  url           text,
  note          text
);

rules (
  id                  text primary key,          -- e.g. 'g6pd-fava'
  condition           text not null,             -- 'g6pd' (later allergen:*, medicine)
  ingredient_en       text not null,
  ingredient_ar       text,
  grade               text not null check (grade in ('alert','uncertain')),
  basis               text not null check (basis in ('medical_evidence','label_ambiguity')),
  evidence_level      text not null check (evidence_level in
                        ('Established','Limited or conflicting','Not reviewed','Not applicable')),
  explanation_en      text not null,
  explanation_ar      text not null,
  uncertain_reason_en text,
  uncertain_reason_ar text,
  source_id           integer not null references sources(id),
  review_status       text not null check (review_status in ('draft','reviewed')),
  reviewer_name       text,
  review_date         date,
  updated_at          timestamptz not null default now(),
  check (evidence_level <> 'Not applicable' or basis = 'label_ambiguity'),
  check (review_status = 'draft' or (reviewer_name is not null and review_date is not null)),
  check (grade <> 'uncertain' or (uncertain_reason_en is not null and uncertain_reason_ar is not null))
);

rule_variants (
  id                   serial primary key,
  rule_id              text not null references rules(id) on delete cascade,
  text                 text not null,
  lang                 text not null check (lang in ('en','ar')),
  needs_native_review  boolean not null default false,
  unknown_follower     text check (unknown_follower in ('uncertain'))
);

rule_exclusions (
  id                   serial primary key,
  rule_id              text not null references rules(id) on delete cascade,
  text                 text not null,
  lang                 text not null check (lang in ('en','ar')),
  needs_native_review  boolean not null default false
);

rule_review_log (
  id             serial primary key,
  rule_id        text not null references rules(id),
  changed_at     timestamptz not null default now(),
  reviewer_name  text not null,
  action         text not null,            -- 'marked_reviewed', 'returned_to_draft', 'edited'
  before_json    jsonb not null,
  after_json     jsonb not null
);

feedback (                                   -- opt-in only
  id           serial primary key,
  rule_id      text,                         -- nullable (e.g. Nothing found)
  result_type  text not null check (result_type in ('alert','uncertain','nothing_found','retake')),
  created_at   timestamptz not null default now(),
  comment      text check (char_length(comment) <= 500)
);

api_usage (                                  -- counts only, no user data
  day          date not null,
  endpoint     text not null,
  calls        integer not null default 0,
  errors       integer not null default 0,
  not_legible  integer not null default 0,
  primary key (day, endpoint)
);

meta ( key text primary key, value text not null );   -- holds 'rules_version' (integer, +1 on every rule change)
```

`feedback` stores only the rule id, result type, timestamp and the optional text, and only if the user opts in. No profile, no scan text, no image, no IP.

## 4. API shapes

- `GET /api/rules` returns `{ "rules_version": 3, "rules": [ <rule objects as in §2, variants and source inlined> ] }`.
- `POST /api/read-label` takes the raw image as the request body (`Content-Type: image/jpeg`, `image/png` or `image/webp`; max 5 MB by default) and returns exactly `{ "text": "...", "legible": true }`. Nothing else is sent in; the profile never is. Errors return `{ "error": "<code>" }` with 403, 405, 413, 415, 429, 500 (`config_error`), 502, 503 or 504.
- `POST /api/feedback` takes `{ "rule_id": "g6pd-fava" | null, "result_type": "alert", "comment": "optional" }`; the server adds the timestamp. Extra fields are rejected.
- Reviewer: `POST /api/reviewer/login`, `GET /api/reviewer/rules` (includes drafts), `POST /api/reviewer/rules/:id/review` (`reviewer_name`, `review_date`), `GET /api/reviewer/usage`.

## 5. Scan result object (in memory; optionally saved on device)

```json
{
  "scan_id": "uuid",
  "scanned_at": "2026-12-01T09:30:00Z",
  "profile": { "condition": "g6pd" },
  "reading": { "text": "Sugar, cocoa butter, legume flour, ...", "legible": true },
  "outcome": "uncertain",
  "matches": [ { "rule_id": "g6pd-legume-unspecified", "matched_text": "legume flour", "grade": "uncertain" } ],
  "rules_version": 1,
  "draft_rules": true,
  "result_language": "en"
}
```

- `outcome`: `alert` | `uncertain` | `nothing_found` | `retake`.
- Precedence: any alert match gives `alert`; else any uncertain match gives `uncertain`; else `nothing_found` if `legible = true`; if `legible = false` the outcome is `retake` regardless of matches.
- The image is never stored. Display text is looked up from the rules at render time.

## 6. Cached demo results: `data/demo-results.json`

Three entries (one `alert`, one `uncertain`, one `nothing_found`), each: `demo_id`, `title`, `image`, and a scan result object. Test: running the engine over each stored `reading.text` with the bundled rules reproduces the stored `outcome` and `matches`.

## 7. On-device profile: `localStorage["diraa.profile.v1"]`

```json
{ "version": 1, "conditions": ["g6pd"], "allergens": [], "ui_language": "ar", "created_at": "2026-12-01T09:00:00Z" }
```

Never sent to any server. Optional history key `diraa.history.v1` (max 20 scans, no images, off by default). "Clear my data" removes both.

## 8. Later: allergens and medicines

**Allergens.** Same rule shape with `condition = "allergen:<name>"`; names, hidden names and sources supplied by the owner.

**Medicines (stricter).** Separate table or file. Additional requirements:
- Shown outside a labelled demo only when `review_status = reviewed` by a pharmacist or physician. Demo entries carry `demo_entry = true` and the tag "Demo example, not a real recommendation".
- The user confirms the active ingredient read from the pack before matching.
- Only two outcomes exist: `known_concern` ("Known concern, ask a pharmacist or doctor") and `no_concern_in_rules` ("No concern found in our rules; this is not approval."). No outcome can say a medicine is OK to take.
- No dosing, no interactions. No real medicine entries are created here.
