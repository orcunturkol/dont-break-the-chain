// app.jsx — assembles the Don't Break the Chain app.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#F76B15",
  "cardStyle": "chunky",
  "chainLook": true,
  "confetti": true,
  "showHero": true
}/*EDITMODE-END*/;

const VIEWS = [
  { id: "year", label: "Year" },
  { id: "month", label: "Month" },
  { id: "weeks", label: "Weeks" },
];

function ViewSwitcher({ view, onChange }) {
  return (
    <div style={{ display: "inline-flex", border: "2.5px solid var(--ink)", borderRadius: 12, overflow: "hidden", boxShadow: "3px 3px 0 var(--ink)", background: "var(--paper)" }}>
      {VIEWS.map((v, i) => (
        <button key={v.id} onClick={() => onChange(v.id)} style={{
          fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14,
          padding: "9px 20px", border: "none", cursor: "pointer",
          borderLeft: i ? "2.5px solid var(--ink)" : "none",
          background: view === v.id ? "var(--ink)" : "transparent",
          color: view === v.id ? "var(--paper)" : "var(--ink)",
          letterSpacing: ".01em",
        }}>{v.label}</button>
      ))}
    </div>
  );
}

function Hero({ habits, accent }) {
  const sets = habits.map(h => new Set(Object.keys(h.done || {})));
  const curs = sets.map(s => window.currentStreak(s));
  const maxCur = curs.length ? Math.max(...curs) : 0;
  const todayKey = window.keyOf(window.today());
  const doneToday = sets.filter(s => s.has(todayKey)).length;
  const maxBest = sets.length ? Math.max(...sets.map(s => window.bestStreak(s))) : 0;
  const perfect = window.perfectDaySet(habits);
  const perfectCur = window.currentStreak(perfect);
  const perfectBest = window.bestStreak(perfect);
  const allDone = habits.length > 0 && doneToday === habits.length;

  const msg = habits.length === 0
    ? "Add a chain to begin."
    : allDone
      ? "Perfect day locked in. Every chain extended — untouchable."
      : doneToday === 0
        ? "Nothing marked yet. One full day keeps the perfect chain alive."
        : doneToday + " of " + habits.length + " done — finish them all for a perfect day.";

  return (
    <div style={{
      background: "var(--ink)", color: "var(--paper)", borderRadius: 18,
      padding: "26px 30px", display: "flex", alignItems: "center", gap: 34,
      flexWrap: "wrap", boxShadow: "6px 7px 0 rgba(28,22,16,.22)", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: .14,
        backgroundImage: "repeating-linear-gradient(135deg, " + accent + " 0 14px, transparent 14px 28px)" }} />
      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontFamily: "'Anton', sans-serif", fontSize: 84, lineHeight: 0.8, color: accent }}>{perfectCur}</span>
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ fontFamily: "'Anton', sans-serif", fontSize: 22, letterSpacing: ".01em" }}>{perfectCur === 1 ? "DAY" : "DAYS"}</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", opacity: .8 }}>Perfect-day chain</div>
        </div>
      </div>
      <div style={{ position: "relative", width: 2, height: 60, background: "rgba(255,255,255,.18)" }} />
      <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 17, fontWeight: 600, marginBottom: 12 }}>{msg}</div>
        <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
          {habits.map((h, i) => {
            const on = sets[i].has(todayKey);
            return (
              <div key={h.id} title={h.name + (on ? " ✓" : "")} style={{
                width: 22, height: 22, borderRadius: 7, background: on ? h.color : "transparent",
                border: "2px solid " + (on ? h.color : "rgba(255,255,255,.35)"),
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 12, fontWeight: 900,
              }}>{on ? "✓" : ""}</div>
            );
          })}
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 600, opacity: .7, marginLeft: 6 }}>
            today
          </span>
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", gap: 22, textAlign: "right" }}>
        <div>
          <div style={{ fontFamily: "'Anton', sans-serif", fontSize: 40, lineHeight: 0.9, color: accent }}>{perfectBest}</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", opacity: .75 }}>Perfect best</div>
        </div>
        <div>
          <div style={{ fontFamily: "'Anton', sans-serif", fontSize: 40, lineHeight: 0.9 }}>{maxBest}</div>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", opacity: .75 }}>Best chain</div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  const [habits, setHabits] = React.useState(() => window.loadHabits());
  const [view, setView] = React.useState("year");

  React.useEffect(() => { window.saveHabits(habits); }, [habits]);

  const soft = t.cardStyle === "soft";

  const toggle = (habitId, key, x, y, willMark) => {
    setHabits(hs => hs.map(h => {
      if (h.id !== habitId) return h;
      const done = { ...(h.done || {}) };
      if (willMark) done[key] = true; else delete done[key];
      return { ...h, done };
    }));
    if (willMark && t.confetti) {
      const h = habits.find(x => x.id === habitId);
      const palette = habits.map(x => x.color).concat(["#E0A100", "#fff"]);
      window.burstConfetti(x, y, [h ? h.color : t.accent, t.accent, "#E0A100", "#fff"]);
      // If marking TODAY just completed every habit, celebrate the perfect day.
      const todayKey = window.keyOf(window.today());
      if (key === todayKey) {
        const doneTodayNow = habits.every(x =>
          x.id === habitId ? true : !!(x.done && x.done[todayKey]));
        if (doneTodayNow && habits.length > 1) {
          setTimeout(() => {
            window.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.32, palette);
            window.burstConfetti(window.innerWidth * 0.25, window.innerHeight * 0.4, palette);
            window.burstConfetti(window.innerWidth * 0.75, window.innerHeight * 0.4, palette);
          }, 140);
        }
      }
    }
  };
  const rename = (id, name) => setHabits(hs => hs.map(h => h.id === id ? { ...h, name } : h));
  const color = (id, c) => setHabits(hs => hs.map(h => h.id === id ? { ...h, color: c } : h));
  const del = (id) => setHabits(hs => hs.filter(h => h.id !== id));
  const add = () => {
    const used = new Set(habits.map(h => h.color));
    const next = (window.HABIT_COLORS.find(c => !used.has(c.hex)) || window.HABIT_COLORS[habits.length % window.HABIT_COLORS.length]).hex;
    setHabits(hs => [...hs, { id: "h" + Date.now(), name: "New habit", color: next, done: {} }]);
  };

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 28px 80px" }}>
      {/* header */}
      <header style={{ marginBottom: 26 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 18 }}>
          <div>
            <h1 style={{
              fontFamily: "'Anton', sans-serif", fontWeight: 400, margin: 0,
              fontSize: "clamp(34px, 5vw, 60px)", lineHeight: 1.0, letterSpacing: ".005em",
              color: "var(--ink)", textTransform: "uppercase", whiteSpace: "nowrap",
            }}>
              Don't break<br />the <span style={{ color: t.accent }}>chain</span>
            </h1>
            <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, color: "var(--ink-soft)", margin: "18px 0 0", fontWeight: 500, maxWidth: 460 }}>
              Do it every day. Mark the day. Keep the chain alive.
            </p>
          </div>
          <ViewSwitcher view={view} onChange={setView} />
        </div>
      </header>

      {t.showHero && <div style={{ marginBottom: 28 }}><Hero habits={habits} accent={t.accent} /></div>}

      {/* habits */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {habits.map(h => (
          <window.HabitCard key={h.id} habit={h} view={view} soft={soft} chain={t.chainLook}
            onToggle={toggle} onRename={rename} onColor={color} onDelete={del} />
        ))}
      </div>

      {/* add habit */}
      <button onClick={add} style={{
        marginTop: 22, width: "100%", padding: "18px", borderRadius: 16,
        border: "2.5px dashed var(--cell-border)", background: "transparent",
        color: "var(--ink-soft)", cursor: "pointer", fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 700, fontSize: 15, letterSpacing: ".01em",
      }}>+ Add a new chain</button>

      <footer style={{ marginTop: 40, textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "var(--ink-soft)", opacity: .8 }}>
        Click any day to mark it. Your chains save automatically on this device.
      </footer>

      {/* tweaks */}
      <window.TweaksPanel>
        <window.TweakSection label="Look" />
        <window.TweakColor label="Accent" value={t.accent}
          options={["#F76B15", "#0EA5A4", "#7C3AED", "#2563EB", "#E11D48"]}
          onChange={(v) => setTweak("accent", v)} />
        <window.TweakRadio label="Card style" value={t.cardStyle}
          options={["chunky", "soft"]} onChange={(v) => setTweak("cardStyle", v)} />
        <window.TweakToggle label="Chain links" value={t.chainLook}
          onChange={(v) => setTweak("chainLook", v)} />
        <window.TweakSection label="Behavior" />
        <window.TweakToggle label="Confetti reward" value={t.confetti}
          onChange={(v) => setTweak("confetti", v)} />
        <window.TweakToggle label="Show hero banner" value={t.showHero}
          onChange={(v) => setTweak("showHero", v)} />
      </window.TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
