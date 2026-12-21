/* =========================================================
   Birthday site: settings you'll edit most often
   ========================================================= */

// Her name shown in the title
const HER_NAME = "Lovee!";

// The big day: December 22, 2026 at 12:00 AM (local time of whoever opens it)
const BIRTHDAY = new Date(2026, 11, 22, 0, 0, 0);

// TEST MODE: while true, the gift can be opened any time.
// Set to false at the end so it only unlocks on the birthday.
const TEST_MODE = false;

// The letter (line breaks are kept; leave "to" or "from" empty to hide them)
const LETTER = {
  to: "",
  body: "Happy Birthday my lovee! I always do! kahit dko pa sabihin lab kita lagii! anywayss sorry love if this is all that i could afford to do for now babawi me sayo and buy u things once na magkaron me ng money for now i hope that you could appreciate this little effort of mine.",
  from: ""    // e.g. "Forever yours, Me"
};

// The purple tulip you can spin in 3D. Optional short message shown under it ("" = none).
const TULIP = {
  caption: ""
};

// The photobook: cover and end-page text
const BOOK = {
  title: "Our Memories",
  subtitle: "",
  end: "To be continued... 💜"
};

// The photobook pages. The photos are in; the captions are still PLACEHOLDERS.
//   src:     path to the photo, e.g. "photos/01.jpg" (leave "" to show a placeholder frame)
//   date:    small sticker on the photo (a date or place). Leave "" to hide it.
//   caption: a short message about how that moment felt
// To add a page, copy a line. To remove one, delete its line.
const PHOTOS = [
  { src: "photos/01.jpg", date: "", caption: "I know it's a little too repetitive but I really love this pic of us and would always cherish this moment🥰" },
  { src: "photos/02.jpg", date: "", caption: "It's crazy how I always needed to muster up all the courage that I have just to put my arms around you" },
  { src: "photos/03.jpg", date: "", caption: "To think that now I could even hug you comfortably and only you, not even a relative." },
  { src: "photos/04.jpg", date: "", caption: "I still can't believe how this was just a few years ago." },
  { src: "photos/05.jpg", date: "", caption: "Then comes our graduation day, yet it didn't feel wrong because I know you and I would still be in the same school" },
  { src: "photos/06.jpg", date: "", caption: "I never thought this day would come too, that you and I would start talking again" },
  { src: "photos/07.jpg", date: "", caption: "And yet here we are 😊" },
  { src: "photos/08.jpg", date: "", caption: "Spending our first proper paskuhan cause we couldn't spend it properly last time (●'◡'●)" }
];

/* ========================================================= */

const $ = (id) => document.getElementById(id);
const gift = $("gift");
const hint = $("hint");

$("herName").textContent = HER_NAME;
if (TEST_MODE) $("testBadge").hidden = false;

const isUnlocked = () => TEST_MODE || Date.now() >= BIRTHDAY.getTime();
const pad = (n) => String(n).padStart(2, "0");

/* ---------- Countdown ---------- */
function tick() {
  const diff = BIRTHDAY.getTime() - Date.now();
  if (diff <= 0) {
    ["days", "hours", "mins", "secs"].forEach((k) => ($("cd-" + k).textContent = "00"));
    if (!gift.classList.contains("open")) hint.textContent = "It's your day! Tap your gift 🎁";
    return;
  }
  const s = Math.floor(diff / 1000);
  $("cd-days").textContent = pad(Math.floor(s / 86400));
  $("cd-hours").textContent = pad(Math.floor((s % 86400) / 3600));
  $("cd-mins").textContent = pad(Math.floor((s % 3600) / 60));
  $("cd-secs").textContent = pad(s % 60);
  if (!gift.classList.contains("open") && !TEST_MODE) {
    hint.textContent = "Your gift unlocks when the timer hits zero ✨";
  }
}
tick();
setInterval(tick, 1000);
if (TEST_MODE) hint.textContent = "Tap the gift! 🎁 (test mode)";

/* ---------- Background doodles ---------- */
(function makeBackground() {
  const bg = $("bg");
  const icons = ["💜", "⭐", "✨", "🌙", "💖", "☁️", "🎈"];
  for (let i = 0; i < 18; i++) {
    const el = document.createElement("span");
    el.className = "float";
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 100 + "%";
    el.style.fontSize = 18 + Math.random() * 26 + "px";
    el.style.animationDuration = 12 + Math.random() * 14 + "s";
    el.style.animationDelay = -Math.random() * 20 + "s";
    bg.appendChild(el);
  }
})();

/* ---------- Confetti ---------- */
function confetti(count = 70) {
  const colors = ["#ff9ed8", "#ffe066", "#c9a7ff", "#ffffff", "#9b5de5", "#8ee3c8"];
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    const size = 8 + Math.random() * 8;
    c.style.width = size + "px";
    c.style.height = size * (Math.random() > 0.5 ? 1 : 0.5) + "px";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.borderRadius = Math.random() > 0.5 ? "50%" : "3px";
    c.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 0.4 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

/* ---------- Gift ---------- */
gift.addEventListener("click", (e) => {
  if (gift.classList.contains("open")) return;

  if (!isUnlocked()) {
    gift.classList.remove("shake");
    void gift.offsetWidth; // restart animation
    gift.classList.add("shake");
    hint.textContent = "Not yet! Wait for the timer 💜";
    return;
  }

  gift.classList.add("open");
  gift.setAttribute("aria-label", "Gift opened");
  hint.textContent = "A letter 💌, a photobook 📸 and a bouquet 💐 just for you! Tap them";
  confetti();
});

/* ---------- Letter ---------- */
const overlay = $("overlay");

function openLetter() {
  $("letterTo").textContent = LETTER.to;
  $("letterBody").textContent = LETTER.body;
  $("letterFrom").textContent = LETTER.from;
  overlay.hidden = false;
}
function closeLetter() { overlay.hidden = true; }

$("envelope").addEventListener("click", (e) => {
  e.stopPropagation();
  if (gift.classList.contains("open")) openLetter();
});
$("closeLetter").addEventListener("click", closeLetter);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeLetter(); });

/* ---------- Photobook ---------- */
const bookOverlay = $("bookOverlay");
const bookPage = $("bookPage");
const prevBtn = $("prevPage");
const nextBtn = $("nextPage");

// cover + one page per photo + end page
const pages = [{ type: "cover" }, ...PHOTOS.map((p) => ({ type: "photo", ...p })), { type: "end" }];
let pageIndex = 0;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

function buildPage(p, i) {
  const wrap = el("div", "page page-" + p.type);
  if (p.type === "cover") {
    wrap.append(
      el("div", "cover-doodle", "📖"),
      el("h2", "cover-title", BOOK.title),
      el("p", "cover-sub", BOOK.subtitle),
      el("p", "cover-tap", "Tap ▶ to turn the page")
    );
  } else if (p.type === "end") {
    wrap.append(
      el("div", "cover-doodle", "💜"),
      el("h2", "cover-title", BOOK.end),
      el("p", "cover-sub", "Happy Birthday!")
    );
  } else {
    const polaroid = el("figure", "polaroid");
    const frame = el("div", "photo-frame");
    if (p.src) {
      frame.classList.add("has-img");
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.caption || "A photo of us";
      frame.appendChild(img);
    } else {
      frame.append(el("span", "ph-emoji", "📷"), el("span", "ph-text", "Photo " + i));
    }
    polaroid.appendChild(frame);
    if (p.date) polaroid.appendChild(el("span", "photo-date", p.date));
    wrap.append(polaroid, el("p", "photo-caption", p.caption));
  }
  return wrap;
}

function showPage(i, dir) {
  pageIndex = Math.max(0, Math.min(pages.length - 1, i));
  bookPage.className = "book-page";
  bookPage.replaceChildren(buildPage(pages[pageIndex], pageIndex));
  void bookPage.offsetWidth; // restart the flip animation
  if (dir) bookPage.classList.add(dir > 0 ? "flip-next" : "flip-prev");
  $("bookCount").textContent = pageIndex + 1 + " / " + pages.length;
  prevBtn.disabled = pageIndex === 0;
  nextBtn.disabled = pageIndex === pages.length - 1;
}

function openBook() { showPage(0, 0); bookOverlay.hidden = false; }
function closeBook() { bookOverlay.hidden = true; }

$("photobook").addEventListener("click", (e) => {
  e.stopPropagation();
  if (gift.classList.contains("open")) openBook();
});
prevBtn.addEventListener("click", () => showPage(pageIndex - 1, -1));
nextBtn.addEventListener("click", () => showPage(pageIndex + 1, 1));
$("closeBook").addEventListener("click", closeBook);
bookOverlay.addEventListener("click", (e) => { if (e.target === bookOverlay) closeBook(); });

// swipe left/right to turn pages
let touchX = null;
bookPage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
bookPage.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) < 40) return;
  showPage(pageIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeLetter(); closeBook(); closeFlower(); }
  if (!bookOverlay.hidden && e.key === "ArrowRight") showPage(pageIndex + 1, 1);
  if (!bookOverlay.hidden && e.key === "ArrowLeft") showPage(pageIndex - 1, -1);
});

/* ---------- Tulip (3D) ---------- */
const flowerOverlay = $("flowerOverlay");
let flowerLoad = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("Could not load " + src));
    document.head.appendChild(s);
  });
}

// the 3D library is only downloaded the first time the tulip is opened
function ensureFlower() {
  if (!flowerLoad) flowerLoad = loadScript("lib/three.min.js").then(() => loadScript("flower.js"));
  return flowerLoad;
}

function openFlower() {
  const cap = $("flowerCaption");
  cap.textContent = TULIP.caption;
  cap.hidden = !TULIP.caption;
  flowerOverlay.hidden = false;
  ensureFlower()
    .then(() => window.TulipViewer.open($("flowerStage")))
    .catch(() => {
      flowerLoad = null;
      const note = document.querySelector(".flower-loading");
      if (note) { note.hidden = false; note.textContent = "Couldn't load the 3D tulip 🌷 Try again in a moment."; }
    });
}
function closeFlower() {
  flowerOverlay.hidden = true;
  if (window.TulipViewer) window.TulipViewer.close();
}

$("tulip").addEventListener("click", (e) => {
  e.stopPropagation();
  if (gift.classList.contains("open")) openFlower();
});
$("closeFlower").addEventListener("click", closeFlower);
flowerOverlay.addEventListener("click", (e) => { if (e.target === flowerOverlay) closeFlower(); });
