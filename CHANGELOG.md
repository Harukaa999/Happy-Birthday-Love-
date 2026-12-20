# Changelog

A running log of every update made to the birthday website.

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
- Photos, memories timeline, music, extra surprises.
