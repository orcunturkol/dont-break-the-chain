// utils.jsx — date math, streak logic, seed data, persistence
// All exported onto window for cross-script use.

const MS_DAY = 86400000;

// ---- date helpers -------------------------------------------------
function pad(n) { return String(n).padStart(2, "0"); }
function keyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function parseKey(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function sameDay(a, b) { return keyOf(a) === keyOf(b); }

// "Today" — real today, but we treat the seeded world as June 10 2026 if real
// date is earlier (so the demo always looks alive). Uses the later of the two.
function today() {
  const real = startOfDay(new Date());
  const demo = new Date(2026, 5, 10); // June 10 2026
  return real > demo ? real : demo;
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DOW = ["S","M","T","W","T","F","S"];
const DOW_FULL = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ---- streak math --------------------------------------------------
// done: a Set of "YYYY-MM-DD" keys.
// Current streak = consecutive completed days ending today, OR ending
// yesterday if today isn't marked yet (chain not "broken" until a full day passes).
function currentStreak(done, ref) {
  ref = ref || today();
  let cursor = startOfDay(ref);
  // If today not yet done, start counting from yesterday so the chain survives.
  if (!done.has(keyOf(cursor))) cursor = addDays(cursor, -1);
  let n = 0;
  while (done.has(keyOf(cursor))) { n++; cursor = addDays(cursor, -1); }
  return n;
}

function bestStreak(done) {
  if (done.size === 0) return 0;
  const keys = [...done].sort();
  let best = 1, run = 1;
  for (let i = 1; i < keys.length; i++) {
    const prev = parseKey(keys[i - 1]);
    const cur = parseKey(keys[i]);
    if (Math.round((cur - prev) / MS_DAY) === 1) { run++; } else { run = 1; }
    if (run > best) best = run;
  }
  return best;
}

// completion % over the calendar year up to & including today.
function completionPct(done, ref) {
  ref = ref || today();
  const yearStart = new Date(ref.getFullYear(), 0, 1);
  const elapsed = Math.round((startOfDay(ref) - yearStart) / MS_DAY) + 1;
  let hit = 0;
  for (const k of done) {
    const d = parseKey(k);
    if (d >= yearStart && d <= ref) hit++;
  }
  return elapsed > 0 ? Math.round((hit / elapsed) * 100) : 0;
}

// total completions this year
function yearCount(done, ref) {
  ref = ref || today();
  const yearStart = new Date(ref.getFullYear(), 0, 1);
  let n = 0;
  for (const k of done) { const d = parseKey(k); if (d >= yearStart && d <= ref) n++; }
  return n;
}

// Perfect day = every habit marked done that day. Returns a Set of keys
// (the intersection of all habits' completion sets).
function perfectDaySet(habits) {
  if (!habits || habits.length === 0) return new Set();
  const sets = habits.map(h => new Set(Object.keys(h.done || {})));
  let inter = sets[0];
  for (let i = 1; i < sets.length; i++) {
    const next = new Set();
    for (const k of inter) if (sets[i].has(k)) next.add(k);
    inter = next;
  }
  return inter;
}

// ---- seed data ----------------------------------------------------
// Build a plausible completion history from Jan 1 to today for the demo.
// strength: 0..1 base adherence. tail: guaranteed current streak length.
function seedHistory(strength, tail, seedNum) {
  const out = {};
  const end = today();
  const start = new Date(end.getFullYear(), 0, 1);
  let rng = seedNum * 9301 + 49297;
  const rand = () => { rng = (rng * 9301 + 49297) % 233280; return rng / 233280; };
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    if (rand() < strength) out[keyOf(d)] = true;
  }
  // Guarantee a clean current streak of `tail` days ending today.
  for (let i = 0; i < tail; i++) out[keyOf(addDays(end, -i))] = true;
  return out;
}

const HABIT_COLORS = [
  { name: "Tangerine", hex: "#F76B15" },
  { name: "Teal", hex: "#0EA5A4" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Magenta", hex: "#EC4899" },
  { name: "Cobalt", hex: "#2563EB" },
  { name: "Lime", hex: "#65A30D" },
  { name: "Gold", hex: "#E0A100" },
  { name: "Crimson", hex: "#E11D48" },
];

function defaultHabits() {
  return [
    { id: "h1", name: "Move your body", color: "#F76B15", done: seedHistory(0.86, 12, 11) },
    { id: "h2", name: "Read 20 pages", color: "#0EA5A4", done: seedHistory(0.78, 5, 23) },
    { id: "h3", name: "Meditate 10 min", color: "#7C3AED", done: seedHistory(0.7, 9, 31) },
    { id: "h4", name: "Write morning pages", color: "#EC4899", done: seedHistory(0.62, 3, 47) },
  ];
}

// ---- persistence --------------------------------------------------
const STORE_KEY = "dbtc_habits_v1";

function loadHabits() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultHabits();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultHabits();
    // rehydrate done as plain objects
    return parsed.map(h => ({ ...h, done: h.done || {} }));
  } catch (e) { return defaultHabits(); }
}

function saveHabits(habits) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(habits)); } catch (e) {}
}

Object.assign(window, {
  MS_DAY, keyOf, parseKey, addDays, startOfDay, sameDay, today,
  MONTHS, MONTHS_SHORT, DOW, DOW_FULL,
  currentStreak, bestStreak, completionPct, yearCount, perfectDaySet,
  HABIT_COLORS, defaultHabits, loadHabits, saveHabits,
});
