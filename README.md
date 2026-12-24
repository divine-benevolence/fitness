# 💪 Mojo — move, nourish, breathe, sleep

**Get your mojo.** Mojo is a free, private, no-account wellness site: follow-along workouts led by a live 3D coach, a vegetarian nutrition atlas built on the official Dietary Reference Intakes, breathing and meditation, and sleep tools. Everything runs in the browser, so it hosts on GitHub Pages with no server.

---

## What's inside

### Move
- **Follow-along classes (10 / 20 / 30 min).** Choose a focus (full body, upper, lower, core, glutes, chest, back, arms, cardio or stretch) and an intensity. Mojo builds a class to the minute: a warm-up that raises the pulse and mobilises the joints you'll use, interval rounds, then a cool-down that stretches what you worked. 16 curated classes sit on the home page and under *Programs → Follow-along*.
- **A 3D coach performs every rep in real time.** It isn't a video or a slideshow. The figure's movement is driven by the session clock, so each rep lines up with the count. It blends smoothly between moves, the camera glides to the best angle for each one, and during rests the coach previews the next move in slow motion.
- **The player** has voice cues, beeps, a halfway call and a 3-2-1 countdown. The timer can flash as an edge glow, a full screen or a ring pulse. There's also tempo control, mirror mode, a seekable timeline and a screen wake lock. Music comes from built-in ambient beds (drone, rain, waves, pulse) or one tap to open your own Spotify, Apple Music or YouTube Music.
- **The body explorer**: tap a muscle on the 3D figure to see the exercises that train it, or start a quick session for that area.
- **69 bodyweight exercises**, each with cues, common mistakes, easier and harder variations, MET values and the muscles worked. You can watch any of them at 0.5×–1.25× speed, from any angle.
- **34 programs**, including the classic 7-minute HICT circuit (Klika & Jordan, ACSM 2013). Every program starts with a warm-up and ends with a cool-down.
- **A builder**: pick exercises and set reps or time, sets and rests per move; Mojo can add an auto warm-up and cool-down.
- **A movement mind map** that grows from the body to regions to muscles to exercises, each drawn as a moving picture.

### Nourish (vegetarian, no egg; dairy and vegan both supported)
- **All 35 nutrients**: macros, essential fats, water, 14 vitamins and 14 minerals. Each one is personalised to your **age, sex, weight, activity level and diet**, with the RDA/AI, the upper limit and the stated adjustments (for example, iron × 1.8 for vegetarians and zinc × 1.5 for vegans).
- **Each nutrient has its own page** covering:
  - what it does, and the signs of getting too little or too much
  - a needs-by-life-stage chart
  - the top vegetarian foods for it, per serving or per 100 g
  - **supplement forms ranked** (for example, magnesium glycinate vs citrate vs oxide)
  - references for every number
- **Plate check**: add a day's meals and Mojo totals 30 nutrients from USDA SR28 data, shows what's low or over the limit, and suggests foods that would close each gap.
- **A nutrition mind map** that grows from macro/micro to protein/carbs/fat to types, then daily quantities, then foods with pictures. There's also a **full DRI table** for every age band, which you can copy as CSV, download or print.
- **Supplement guide**: who actually needs what, the best form of each, how to read a label for elemental amounts, and what the evidence says on sports supplements.
- **109 foods**, coloured 3D pictures, each traceable to its USDA NDB number.

### Labels (packaged food)
Its own tab in the bottom bar. Search it, scan it, stamp it.
- **Find any pack**: search by name, type the barcode, or tap **Scan** to read the barcode with your camera (or from a photo). Product data comes from [Open Food Facts](https://world.openfoodfacts.org), a free, open database of packaged foods. It allows requests straight from the browser, so this works on GitHub Pages with no server and no API key. Crowd-sourced mistakes are caught and flagged: kJ typed as kcal, a sodium of 0 when salt is an ingredient, sugar above total carbs. No pack handy? Load an example, or type a label in.
- **A real nutrition label** shows the result. You can type into it per 100 g or per serving, and the other column fills itself in. Per-100 g values carry UK traffic-light markers (low, medium, high), and the last column shows what *your* portion uses of *your* day. Ingredient flags are read from the ingredient list: hydrogenated fat, sugar in the top three, refined flour first, synthetic colours, sweeteners, notable additives and ultra-processed (NOVA 4).
- **A rubber stamp** slams down with the verdict: **Approved**, **Go easy**, **Handle with care** or **Rejected**. *Guess first* hides the stamp until you've made your call, and keeps score.
- **Your day, in numbers**: a big box of your daily energy, macros, limits (sugar, saturated fat, sodium, trans fat) and 11 vitamins and minerals. It's personalised from the profile used in Nourish and can be scaled to a meal or a snack. Each tile draws in how much the pack on the label uses, and one *number of the day* is highlighted.
- **Daily 3**: three quick questions a day on your numbers and the label rules, with a streak.
- **My shelf**: every pack you've checked, stamped, filterable by stamp, and stored in `localStorage`.
- **What to avoid** (must, should, ideally), with a "no need to fear" list, a cheat sheet of cut-offs, front-of-pack tricks, swaps and pantry staples. The longer explanations sit behind the little **i** buttons.

### Breathe & Sleep
- Seven breathing patterns (box, cyclic sighing, coherent, 4-7-8, bhramari, alternate nostril, long exhale), each guided by a breathing orb. There's also a meditation timer with singing bowls and a body scan.
- Sleep tools:
  - a sleep-cycle calculator
  - AASM sleep needs by age
  - a caffeine-half-life curve against your bedtime
  - a wind-down checklist
  - a sleep log

### The 10 S's
Sleep, sunlight, squats, strength training, supplements, socialization, skillset, savor, stress control and stillness, on one page (`#tens`) with a ten-part dial and a seven-day view. The dial also sits on Today and in the Garden. Where each one lives:

| S | Where it fits | How it gets ticked |
| --- | --- | --- |
| Sleep | Sleep | From the sleep log: 7 h for adults, more for younger ages |
| Sunlight | Sleep | Minutes of daylight, goal 10 |
| Squats | Move, plus the *Squat Snack* program | Reps from classes count themselves; add your own sets. Goal 10, 30, 50 or 100 |
| Strength training | Move | Training today, or two strength days in the last seven (the WHO minimum), so rest days don't cost you |
| Supplements | Supplement guide | One tap: took mine, or none needed |
| Socialization | The 10 S's page | One tap, plus a link to invite someone to a class |
| Skillset | Move | Name something new and awkward; 15 minutes of practice |
| Savor | Breathe | Three things you're grateful for; an earlier one comes back to you each day |
| Stress control | Breathe | 5 minutes of paced breathing |
| Stillness | Breathe | 5 minutes on the meditation timer |

Each card says why it is on the list and links its source.

Under the dial on Today sits a reminder that most of this is free: walking, sunlight, sleep, water, quiet time, a slow breath and gratitude, each linking to its place in Mojo.

### Garden & Studio
- **Garden**: each day becomes a flower with one petal each for move, nourish, breathe and sleep. You also get streaks, a 12-week view, water and mood tracking, and your session history.
- **Studio**:
  - 9 palettes plus a custom accent colour, and 11 typefaces for headings, body and numbers
  - text size and corner roundness
  - **8 coach avatars** (Clay, Porcelain, Atelier, Chrome, Neon, Hologram, Shadow, Unit-7) and skin tones
  - timer flash style and colour, voice, beeps, haptics, count-in and auto-advance
  - background aura, grain and reduced motion
  - data export/import

Everything you log stays in your browser's `localStorage`. There is no account, no tracking and no server. The only outside request is a product search or barcode lookup in Label check, which sends the search words or barcode to Open Food Facts.

---

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Node 20 or newer is required (the CI uses 22).

## Publish on GitHub Pages

The site is fully static and Pages-ready:
- It uses a relative `base: './'`, so it works from any sub-path such as `https://<user>.github.io/fitness/`.
- It uses hash routing (`#move`, `#n-iron`, …), so deep links never 404.
- All fonts, pictures and data are self-hosted; there are no external CDNs.
- `public/.nojekyll` is included.

**One-time setup:** on GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

After that, every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site and publishes `dist/`. You can also start a deploy by hand from the **Actions** tab (*Deploy to GitHub Pages → Run workflow*).

To host somewhere else, upload the contents of `dist/` to any static host (Netlify, Cloudflare Pages, S3, or a USB stick opened through a local web server).

---

## Project map

```
src/
  figure/          3D coach: procedural rig, FK/IK pose engine, animations, avatars, poster painter
  data/            exercises, programs, nutrients (DRIs), foods (generated from USDA SR28), references
  lib/             workout engine (step builder, timed-session generator), nutrition and label analysis, Open Food Facts client, barcode reader, audio, router
  state/           tiny persisted stores (settings, journal, plate, checked labels, custom workouts)
  components/      Figure, Poster, MindMap, FoodPic, NutrientCard, ui kit, labels/ (Label check pieces) …
  pages/           one file per screen
  styles/          global design system + page styles
scripts/build-foods.mjs   regenerates src/data/foods.generated.ts and public/food/ (npm run data:foods)
dev.html + src/dev.ts     developer contact sheet of every exercise pose (open /dev.html in dev mode)
```

**How a follow-along class is built** (`timedSession` in `src/lib/workout.ts`):
1. The warm-up and cool-down lengths scale with the class length.
2. The work/rest split comes from the intensity, for example 30/20, 40/20 or 45/15.
3. The generator searches for the number of moves × rounds that best fills the remaining time.
4. Any leftover seconds go to the final stretch.

Classes come out within a few seconds of the target, and their ids (`fa-<focus>-<minutes>-<level>`) regenerate the same class every time, so links can be shared.

---

## Sources

Every nutrient page links its own references; the full list is on the **About** page. The main sources are:
- **National Academies (NASEM/IOM) Dietary Reference Intakes**, and the **NIH Office of Dietary Supplements** fact sheets.
- **USDA National Nutrient Database for Standard Reference, Release 28**. Each food links to FoodData Central for cross-checking.
- **WHO** physical-activity and sugar guidelines; **ICMR-NIN** and **EFSA** for context; and the **Academy of Nutrition & Dietetics** position on vegetarian diets.
- **ISSN** position stands on protein and creatine; the **Compendium of Physical Activities** for MET values; and **Mifflin–St Jeor** for energy estimates.
- **AASM** sleep-duration consensus, research on caffeine pharmacokinetics, and Balban et al. 2023 on cyclic sighing.

> Mojo is for education and general fitness, not medical advice. Check with a doctor before starting a new exercise programme or supplement, especially if you are pregnant, have a medical condition or take medication.

---

## Guide: making this the best fitness site it can be

What makes people come back is less about features and more about **friction, feedback and identity**. Here is what the site does now and what to add next, in rough order of value.

**Already built in**
1. **One tap to start.** Today's class is on the home page, already sized to 10 or 20 minutes. Every decision you remove brings people back.
2. **A coach, not a catalogue.** The live 3D figure is the "instructor". Voice, countdowns and the next-move preview make it feel led.
3. **Visible progress that isn't punishing.** The Garden flower grows, and a missed day is just a smaller flower. Petals cover the whole person, not just workouts.
4. **Trust.** Every number links to a source, and there is no account, ads or tracking.
5. **Make it yours.** Themes, fonts and avatars give people a sense of ownership.

**Worth adding next**
1. **Install as an app (PWA).** A manifest and service worker give a home-screen icon and offline classes, which is the single biggest retention win for a site. Pages supports it.
2. **Gentle reminders.** Web Push or calendar (.ics) export for "your 10 minutes at 7:30".
3. **Progression.** Programs that level up over 4–8 weeks (more rounds, harder variations), and a "too easy / too hard" rating that adjusts the next class. The finish screen already asks how it felt.
4. **Sharing and accountability.** A shareable image of the day's flower or a finished class, and a "do it with a friend" link to the same class (ids are deterministic, so this is easy).
5. **More kinds of training.** Equipment modes (dumbbells, bands, chair), prenatal and senior-safe filters, yoga flows, mobility for runners and desk workers, and a pain-aware "avoid knees / wrists" switch.
6. **Recipes and a weekly plate.** Turn the Plate check into meal ideas that fill the gaps you see most often, then into a shopping list.
7. **Health data import.** Read steps or sleep from a file export (Apple Health XML, Google Fit or Fitbit CSV) without a server.
8. **Accessibility pass.** Captions are already on screen. Next: audio descriptions of each move, higher-contrast themes, and a screen-reader run-through.
9. **Real-world check.** Ask a physiotherapist and a registered dietitian to review the cues, progressions and nutrient copy. Mojo already cites sources, and expert review makes the site properly trustworthy.
10. **Optional sync.** If people ask for it, add end-to-end-encrypted sync (for example via a user-provided cloud file) while keeping the no-account default.

---

## Credits & licences
- Food and interface pictures: **Fluent Emoji 3D** by Microsoft (MIT).
- Food composition: **USDA SR28** (public domain).
- Typefaces via Fontsource (SIL OFL): Fraunces, Instrument Serif, Syne, Unbounded, Space Grotesk, Outfit, Manrope, Inter, DM Sans, Atkinson Hyperlegible and JetBrains Mono.
- 3D rendering by three.js (MIT); interface by React (MIT).
- All sound is synthesised live in the browser.
