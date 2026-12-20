/* =========================================================
   Birthday site: settings you'll edit most often
   ========================================================= */

// Her name shown in the title
const HER_NAME = "My Love";

// The big day: December 22, 2026 at 12:00 AM (local time of whoever opens it)
const BIRTHDAY = new Date(2026, 11, 22, 0, 0, 0);

// TEST MODE: while true, the gift can be opened any time.
// Set to false at the end so it only unlocks on the birthday.
const TEST_MODE = true;

// The letter. Leave empty for now; fill it in when you're ready.
const LETTER = {
  to: "",     // e.g. "Dear Her Name,"
  body: "",   // the message (line breaks are kept)
  from: ""    // e.g. "Forever yours, Me"
};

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
  hint.textContent = "There's a letter for you 💌 Tap it!";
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
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLetter(); });
