# Changelog

A running log of every update made to the birthday website.

## v0.7.0 — Background music (2026-12-21)

### Added
- Background music: **"Mahika" by Adie & Janine Berdin** (`audio/mahika.mp3`, 3:20, about 3 MB). It loops.
- It **starts on her first tap anywhere** on the page (phones don't allow sound before a tap), even while the gift is still locked.
- Volume is **fixed at 50%** and there is no volume control on the page (`MUSIC_VOLUME` in `script.js`). On iPhones the page can't set volume directly, so the 50% is applied with a Web Audio gain control there. Her phone's own volume buttons still work, as they always will.
- A small cartoon 🎵 button in the top-left corner turns the music off and on. It pulses until she taps, so she notices it.
- The music pauses when she switches to another app or tab, and resumes when she comes back.

### Notes
- Tested over a local web address (the same way GitHub Pages serves it): no sound before a tap, plays after a tap, the button works, an outside attempt to change the volume snaps back, and the letter, photobook and bouquet all still work with the music on. No errors.
- The song file is stored in the public repo, so anyone with the link could download it.
- The embedded cover art was removed from the file to keep it small.

## v0.6.1 — Test mode off, gift locked until her birthday (2026-12-21)

### Changed
- `TEST_MODE` is now **`false`**. The yellow "Test mode" badge is gone and the gift is **locked until December 22, 2026, 12:00 AM** (the time on the phone opening it). Before then, tapping the gift just shakes it and says "Not yet! Wait for the timer 💜".

### Tested
- With a fake clock set to Philippine time: locked at 7:30 PM and at 11:59:50 PM on Dec 21, unlocked at 12:00:05 AM on Dec 22 and all day after. No errors.

### Notes
- To test the opened gift again later, set `TEST_MODE = true` temporarily (and set it back to `false` afterwards).
- The lock is a "soft" lock: it follows the phone's clock, and the page's code is public, so it keeps the surprise but is not a secret.

## v0.6.0 — Tulip bouquet (2026-12-21)

### Changed
- **Fixed the tulip shape.** The old petals were narrow at the top and wide at the bottom, so the flower looked upside down. Petals are now cup-shaped: narrow at the base, widest near the top, opening slightly like a real tulip.
- The single tulip is now a **bouquet** like the reference photo: 5 purple tulips in different shades (deep purple, violet, orchid, plum), green leaves, little white baby's breath, pink and cream wrapping paper, and a purple ribbon with a bow. Same cartoon style and purple colours as before.
- The smiling face stays on the tallest tulip in the middle.
- Tilt all the way up in the 3D viewer to look straight down on the bouquet, like the top-view photo.
- The small bouquet in the gift box is now a matching hand-drawn picture (3 tulips, leaves, baby's breath, pink wrap) instead of the old single flower.
- The letter and photobook sit slightly further out so the bouquet has room. The hint text now says "a bouquet 💐".

### Notes
- Tested on a phone-sized screen: the letter, photobook and bouquet all open, close and reopen without errors.
- The 3D bouquet is made of more pieces than the single tulip. It should still run smoothly on a normal phone, but an older phone could be slower.

## v0.5.1 — New title (2026-12-21)

### Changed
- The entry screen title now reads **"Happy Birthday Lovee!"** instead of "Happy Birthday Kehlene". Only the big line changed (`HER_NAME` in `script.js` is now `"Lovee!"`).

## v0.5.0 — 3D purple tulip (2026-12-21)

### Added
- A **purple tulip** now rises from the middle of the gift box, between the letter and the photobook.
- Tapping it opens a full-screen **3D viewer** in the same cartoony style (outlined, cell-shaded, with a smiling face and floating sparkles).
- **Drag** to spin it around and tilt it, **pinch or scroll** to zoom (zooming glides up toward the flower head). It turns slowly by itself until touched, and resumes after a few seconds of no touch.
- New files: `flower.js` (the tulip and its controls) and `lib/three.min.js` (the 3D library, three.js r150, included in the repo so nothing is loaded from outside). The library only downloads the first time the tulip is opened, so the first page load stays fast.
- New setting in `script.js`: `TULIP.caption`, an optional short message shown under the tulip (empty for now).

### Changed
- When the gift opens, the lid now pops off and fades away, the letter moves to the left and the photobook to the right, so the tulip stands clear in the middle.
- Hint text now mentions the tulip.

### Fixed
- The photobook's **✕ button could not be tapped** (the page area sat on top of it, so only tapping outside the book closed it). It is now always on top. This bug dates from v0.2.0.

### Notes
- If a phone can't run 3D graphics, the viewer shows a short message instead of breaking the page.
- Tested on a phone-sized screen: letter, photobook and tulip all open, close and reopen without errors.

## v0.4.2 — Decisions (2026-12-21)

### Decided (no code changes)
- The café strip stays as **one tall page** (not split).
- **No more photos** will be added. The book stays at 8 photos.
- `TEST_MODE` stays **on** for now. Still to switch off before launch.
- The photos stay on the public repo for now, until the signal is given to take them back.

## v0.4.1 — Removed the letter heading (2026-12-21)

### Changed
- Removed the "Dear Kehlene," heading. The letter now starts directly with the message (`LETTER.to` is `""`).

## v0.4.0 — The letter and her name (2026-12-21)

### Added
- Her name, **Kehlene**, now shows in the title ("Happy Birthday Kehlene").
- The letter is written into the envelope, **word for word as written**, with no edits to the wording.
- A "Dear Kehlene," heading at the top of the letter.

### Notes
- The letter has no sign-off yet (`from` is empty). Add one in `LETTER.from` in `script.js` if wanted.
- To remove the "Dear Kehlene," heading, set `LETTER.to` to `""`.

### To do
- Decide: keep the café strip as one page, or split it into 3.
- Add more photos if wanted.
- Before launch: set `TEST_MODE = false`.

## v0.3.2 — Real captions checked and layout fixed (2026-12-21)

### Changed
- Reviewed the 8 real captions written in `script.js`. The code is valid and they match the swapped photo order, so no caption swap was needed.
- Fixed two small typos: photo 8 "Spending **out** first proper paskuhan" is now "**our** first", and photo 3 got a comma ("and only you**,** not even a relative").
- The ◀ ▶ buttons now **always stay visible**. Before, long captions on small phones pushed them off the bottom of the card.
- On short phones the photo and caption shrink a little so long captions fit without scrolling.

### To do
- Write the letter, and add her name.
- Decide: keep the café strip as one page, or split it into 3.
- Add more photos if wanted.
- Before launch: set `TEST_MODE = false`.

## v0.3.1 — Swapped photos 6 and 7 (2026-12-21)

### Changed
- Photos 6 and 7 swapped places by swapping the image files (`photos/06.jpg` and `photos/07.jpg`). `script.js` was not touched.
- The **campus crosswalk** photo is now page 6, and the **café strip** is now page 7.
- Captions were **not** swapped; they stay where they are until asked.

## v0.3.0 — First 8 photos (2026-12-21)

### Added
- The first 8 photos are in the photobook (`photos/01.jpg` to `photos/08.jpg`), in the order they were sent. They were resized to at most 1200px wide to keep the page fast on phones.
- Photo frames now **fit each photo's own shape** (portrait, wide landscape, or the tall café strip), so nobody gets cropped.

### Changed
- Date/place stickers are hidden for these photos (`date: ""`).
- When the gift opens, the page now makes extra room above the box so the hint text no longer overlaps the letter and photobook.

### Notes
- Captions are still **placeholders**.
- Photo 6 is a 3-frame café strip shown as one tall photo. It can be split into 3 separate pages if preferred.

### To do
- Write a short caption for each photo (how that moment felt).
- Decide: keep the café strip as one page, or split it into 3.
- Write the letter, and add her name.
- Add more photos if wanted.
- Before launch: set `TEST_MODE = false`.

## v0.2.0 — Photobook (2026-12-21)

### Added
- A cartoon photobook now pops out of the gift box next to the letter (letter on the left, book on the right).
- Tapping the photobook opens a page-flipping book: a cover page, one page per photo, and an end page.
- Each photo page is a polaroid-style photo with a small date/place sticker and a **short caption** about how that moment felt.
- Turn pages with the ◀ ▶ buttons, by swiping on a phone, or with the arrow keys. Esc closes it.
- New settings in `script.js`: `BOOK` (cover and end text) and `PHOTOS` (the list of pages).
- `photos/` folder for the real pictures.

### Notes
- The photobook is **placeholder only**: 6 blank frames with "Date / place" stickers and sample caption text. Replace them in `PHOTOS` when the photos are ready.
- Envelope position and animation were adjusted to make room for the book. The letter is unchanged and still blank.
- Tip: resize photos to about 1200px wide before adding them so the page loads fast on a phone.

## v0.1.0 — Foundation (2026-12-21)

### Added
- Project files: `index.html`, `style.css`, `script.js`.
- Cute, cartoony purple theme (thick outlines, chunky shadows, rounded shapes) using the Fredoka and Caveat fonts.
- Floating background doodles (hearts, stars, moons, clouds, balloons).
- Countdown timer (days / hours / minutes / seconds) to **December 22, 2026, 12:00 AM**.
- Cartoon gift box with a face, bow and ribbon that wiggles, shakes when locked, and pops open with confetti.
- A letter envelope that rises out of the gift box; tapping it opens a lined-paper letter.
- The letter is **intentionally blank** for now. Its text lives in the `LETTER` object in `script.js`.
- Settings at the top of `script.js`: `HER_NAME`, `BIRTHDAY`, `TEST_MODE`, `LETTER`.

### Notes
- `TEST_MODE = true`, so the gift opens any time and a yellow "Test mode" badge shows. Set it to `false` before the big day so the gift only unlocks on December 22.
- Phone-first layout; respects reduced-motion settings.

### Next ideas
- Write the letter.
- Add her real name.
- Real photos and captions.
- Music, extra surprises.
