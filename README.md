# 💜 Birthday Website

A cute, cartoony, purple-themed interactive birthday site: a countdown, and a gift box with a letter, a photobook and a 3D purple tulip bouquet inside, with background music.

## Run it
Open `index.html` in a browser. No build step.

## Settings (top of `script.js`)
| Setting | What it does |
| --- | --- |
| `HER_NAME` | Name shown in the title |
| `BIRTHDAY` | When the gift unlocks (Dec 22, 2026, 12:00 AM) |
| `TEST_MODE` | `true` = gift opens any time. Set to `false` for launch |
| `LETTER` | The letter's `to`, `body` and `from` text (blank for now) |
| `MUSIC_VOLUME` | Fixed music volume (`0.5` = 50%). The song is `audio/mahika.mp3` |
| `TULIP` | Optional short caption shown under the 3D bouquet (`caption`, empty for now) |
| `BOOK` | Photobook cover title, subtitle and end-page text |
| `PHOTOS` | The photobook pages: `src` (photo path), `date` (sticker) and `caption` (short message). Placeholders for now |

## Adding photos
Put pictures in the `photos/` folder (about 1200px wide is plenty), then point each entry in `PHOTOS` at one, e.g. `src: "photos/01.jpg"`.

## To do
- [x] Captions for the 8 photos
- [x] Café strip (photo 7): stays as one page
- [x] The letter, and her name
- [x] Extra photos: none needed
- [x] Set `TEST_MODE = false` before launch (done, gift unlocks Dec 22, 12:00 AM)
- [ ] Take the photos back off the public repo (waiting for the signal)

## Updates
See [CHANGELOG.md](CHANGELOG.md) for everything that's changed.
