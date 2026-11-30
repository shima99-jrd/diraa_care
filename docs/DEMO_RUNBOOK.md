# DIRAA CARE: Demo runbook

For the Omantel AI Hackathon assessment, 1 Dec 2026. Plan A is a live scan, Plan B is the saved demo examples, Plan C is screenshots.

**Live app (production, public, no Vercel login needed): https://diraa-care.vercel.app**
Health check: https://diraa-care.vercel.app/api/health (expect `{"ok":true,"config":true,"provider":true}`). Vercel project: `alshaima/diraa-care`. Do not use the long `diraa-care-xxxx-alshaima1.vercel.app` deployment links on a phone: they are protected by Vercel login.

## 1. Before the demo (do these the night before and again an hour before)

| # | Check | How | Done |
| --- | --- | --- | --- |
| 1 | The three demo photos exist and the saved examples are generated | `public/demo/hit.jpg`, `ambiguous.jpg`, `nothing.jpg`, then `npm run build:demo`; it must print `hit=alert, ambiguous=uncertain, nothing=nothing_found`. Commit `data/demo-results.json`. | ☐ |
| 2 | API key is valid | `npm run read:demo` prints text for each photo (or `/api/health` below) | ☐ |
| 3 | Provider quota is not used up | Check the usage page of your Google AI Studio project. A live scan that ends in Nothing found makes two calls (double read); Alert and Uncertain make one. A busy model adds fallback calls. Plan for about 40 calls. | ☐ |
| 4 | Models are answering with the default chain: primary `gemini-3.5-flash-lite`, fallbacks `gemini-3.1-flash-lite,gemini-3.6-flash` | `npm run read:demo`: Alert and Uncertain photos show **1 read** (about 1 to 2.5 s); the Nothing found photo shows **2 reads** and a few seconds in total (about 2.5 s locally, about 4 s on the live site; not 20+ s). `npm run compare:models` compares the models. | ☐ |
| 4b | **Check `LABEL_MODEL` and `LABEL_MODEL_FALLBACKS` in Vercel.** | Vercel project, Settings, Environment Variables. Values set there **override the code defaults**. Either delete both variables (the code defaults apply) or set exactly: `LABEL_MODEL=gemini-3.5-flash-lite` and `LABEL_MODEL_FALLBACKS=gemini-3.1-flash-lite,gemini-3.6-flash`. An old value left there (for example `gemini-3.8-flash`) makes the deployed app slower than your local one. Redeploy after changing them. **Seen on 30 Nov:** the project had `LABEL_MODEL=gemini-3.8-flash` (the function log showed it as the primary); a live Nothing found scan then took 26 s and its second read failed, so it would have shown Retake. `LABEL_MODEL` was then deleted in Vercel and production redeployed (30 Nov): the function log now shows `gemini-3.5-flash-lite` as the primary and `/api/health` is ok. **Live results (production, from a laptop, 30 Nov):** with the first version of the double read, a Nothing found scan took 22 s, 21 s and 6 s and the second read failed in two of three runs (Retake). The cause was in the function log: the next model in the chain hangs about half the time, and each hung model used its full time share. The second read is now **hedged** (candidates run side by side, the first answer wins), and 12 of 12 Nothing found scans completed in **2.6 to 4.7 s (median 4.1 s)**; Uncertain and Alert scans take 2 to 3 s with one read. Provider load changes, so **re-test the day before**; `vercel logs` shows every attempt (model, time, result), and Plan B (demo examples) is the fallback. | ☐ |
| 5 | Deployed URL loads over HTTPS | Open https://diraa-care.vercel.app on the phone. HTTPS is required for the camera. | ☐ |
| 6 | Health check | Open `<your-url>/api/health`. Expect `{"ok":true,"config":true,"provider":true}`. `config:false` = environment variables missing on Vercel. `provider:false` = key, quota or provider problem. | ☐ |
| 7 | App opened once online on the demo phone | Open the URL, wait for the Scan screen, close and reopen. This stores the app for offline use (the first visit caches it). Then turn on airplane mode and reopen to check it opens. | ☐ |
| 8 | Profile picked and language set | Welcome → G6PD → Continue, once, on the demo phone | ☐ |
| 9 | Demo products on hand | The three sample labels (printed, or open on a second screen) and the three photos in the phone gallery | ☐ |
| 10 | Phone charged, brightness up, do-not-disturb on | | ☐ |
| 11 | Hotspot backup | A second phone's hotspot name and password written down; connect once to test | ☐ |
| 12 | Plan C ready | Screenshots saved (see §5) | ☐ |
| 13 | Arabic reviewed | `docs/ARABIC_REVIEW.md` filled in by a native reader and applied (or say it is a draft) | ☐ |
| 14 | MedlinePlus link set (done 30 Nov 2026: the fava rule links to the MedlinePlus Genetics G6PD page; re-open it once) | The verified URL in `data/rules.json` (`source_url` of the fava rule). Until then the screen says "link to be confirmed". | ☐ |

**Expected speed in Plan A** (default model chain): Alert and Uncertain scans make **one read** (about 1 to 2.5 s). A Nothing found scan makes **two reads** (the second read is hedged: the next model and the same model with a different prompt run side by side and the first answer wins) and took **2.6 to 4.7 s on the live site (median 4.1 s, 12 of 12 runs)**. If the provider is overloaded it can take longer, up to 25 s, and then shows Retake or an Error: switch to Plan B.

## 2. The 3-minute demo (Plan A, live)

Say the one-line problem first (10 seconds): "People with G6PD deficiency cannot tell from a label whether a product has something they should avoid. DIRAA CARE reads the label and checks it against fixed, sourced rules. The AI only reads; it never decides."

| Time | Tap or do | What to say / point at |
| --- | --- | --- |
| 0:10 | Open the app icon. You land on **Scan** (profile already saved). | "G6PD profile is saved on this phone only. No account." |
| 0:25 | Tap **Take photo**. Photograph the ingredient list of sample label 1 (hit: the Alert one). | "One photo. It is resized on the phone before it is sent." |
| 0:40 | Wait on **Reading the label…** (a few seconds). | |
| 0:50 | **Alert** appears. | Point at: the label "Alert", the wording as printed on the label, the reason, **Evidence level**, **Source**, and the **Draft rules, pending specialist review** badge. |
| 1:10 | Tap **Scan another product** → **Take photo**. Photograph sample label 2 (ambiguous: the Uncertain one). | "The label only says legume flour, so we cannot tell. We say so." |
| 1:30 | **Uncertain** appears. | "It does not guess. It tells you to check." |
| 1:45 | Tap **Scan another product** → **Take photo**. Photograph sample label 3 (nothing: Nothing found). | |
| 2:05 | **Nothing found** appears. | Point at **This is not a guarantee.** "We never say a product is fine." |
| 2:20 | Tap the language button (**العربية**). | "Full Arabic and right-to-left." |
| 2:35 | Tap **About** → read the first two bullets → **Back**. | "AI reads. Fixed rules decide. Rules are drafts until a specialist reviews them." |
| 2:50 | Close. | State the limitations (§6) in one sentence each. |

**Final build, 30 Nov 2026:** the profile now has allergens, and a medicine check exists (Scan screen, "Check a medicine"). For the demo keep the profile on **G6PD only** (the three sample labels are G6PD examples). The server makes a second read on **every** legible scan (it never sees the profile), so Alert and Uncertain scans now take about as long as Nothing found (see the measured times in the final report). Demo medicine photos are not included; the medicine check is not part of the 3-minute script.

## 3. Plan B: saved demo examples (no AI, no internet needed)

Use when the live scan is slow, the Wi-Fi is bad, or the API fails. The saved text was read earlier from the three sample-label photos (generated test labels, not real products) and goes through the **same rules engine**, so the result screens are the real ones.

1. On **Scan**, tap **Try a demo product** (the row near the bottom). If a scan failed, the Error or Retake screen also has **Use a demo example instead**.
2. Tap **Demo product 1** → Alert. Then **Scan another product** → **Try a demo product** → **Demo product 2** → Uncertain → same for **Demo product 3** → Nothing found.
3. Every demo result carries the tag **Demo example (saved result, sample label)**. Say it out loud: "These are generated sample labels, not real products, so nobody mistakes them for a real product."

## 4. If something fails: what to do and say

| What happens | Do | Say |
| --- | --- | --- |
| Nothing found scan takes a few seconds longer, or ends in "We couldn't read this clearly." although the photo is fine | The app reads a clean label twice and shows Nothing found only if both reads agree. If the second model is busy or the reads differ, it shows Retake. Tap **Retake photo**, or use Plan B. | "Before it says nothing was found, it checks twice. If the two reads disagree, it asks for a new photo instead of guessing." |
| Photo is blurry or glare → "We couldn't read this clearly." (Retake) | Tap **Retake photo**, tilt away from the light | "When it cannot read, it asks for a new photo instead of guessing. That is deliberate." |
| Error screen (network, busy) | Tap **Try again** once. If it fails again, **Use a demo example instead**. | "The live reading service is busy. Here is a saved example, read earlier from a sample label." |
| Very slow reading (over 25 s) | Wait for the Error screen, switch to Plan B | "The model is busy; the app has a time limit and fallbacks." |
| "Too many scans" | Wait a minute, or Plan B | "There is a rate limit to protect the service." |
| Phone offline | The offline banner shows. Use **Try a demo product**. | "It opens offline and the saved examples still work. Scanning needs internet." |
| App does not load | Switch to the hotspot; if still no, Plan C | |
| Camera does not open | Tap **Upload a photo** and pick from the gallery | "Camera permission is off. Upload works too." |
| Result looks wrong | Do not argue. Say: | "The rules are drafts and have not been reviewed by a specialist. That is why the badge is on every result." |

## 5. Plan C: screenshots / recording

Capture on the demo phone (or `npm run dev` in a phone-sized browser) and keep them in `docs/screenshots/` and on the phone: Welcome, Scan, Reading, Alert, Uncertain, Nothing found, Retake, Error, About, and Alert in Arabic. Optionally record a 60-second screen recording of the full Plan A flow. Walk through them in the same order as §2.

## 6. Known limitations (say these honestly)

- The rules are **drafts**. No specialist has reviewed them; every result says so.
- The rule set is **small**: fava / broad bean, unspecified legume wording and chickpea. Other legumes (pea protein, lentil, soy lecithin, peanut) are deliberately not flagged. "Nothing found" is **not a guarantee**.
- Reading the label can fail on **curved packs, glare and low light**; the app then asks for a retake. The reading model can also make mistakes.
- The Arabic text is a draft and still needs a native review.
- The fava source link is "to be confirmed" until the verified MedlinePlus URL is added.
- **No outside user testing** has been done yet.
- Information only. Not medical advice. Check with a doctor or pharmacist.
- Live scans need internet; the app opens offline only after one online visit.
