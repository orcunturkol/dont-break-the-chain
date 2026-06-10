// habitcard.jsx — one habit: header, stats, mark-today, calendar.
// <HabitCard habit view soft onToggle onRename onColor onDelete />

function StatChip({ value, label, color, big }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: big ? 0 : 56 }}>
      <div style={{
        fontFamily: "'Anton', sans-serif", fontWeight: 400,
        fontSize: big ? 40 : 22, lineHeight: 0.92, color: color || "var(--ink)",
        letterSpacing: ".01em",
      }}>{value}</div>
      <div style={{
        fontFamily: "'Space Grotesk', sans-serif", fontSize: 9.5, fontWeight: 700,
        letterSpacing: ".09em", textTransform: "uppercase", color: "var(--ink-soft)", marginTop: 3,
      }}>{label}</div>
    </div>
  );
}

function ColorPopover({ current, onPick, onClose }) {
  React.useEffect(() => {
    const h = () => onClose();
    window.addEventListener("click", h);
    return () => window.removeEventListener("click", h);
  }, []);
  return (
    <div onClick={(e) => e.stopPropagation()} style={{
      position: "absolute", top: 52, left: 0, zIndex: 50,
      background: "var(--paper)", border: "2.5px solid var(--ink)", borderRadius: 12,
      boxShadow: "4px 4px 0 var(--ink)", padding: 12,
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, width: 168,
    }}>
      {window.HABIT_COLORS.map(c => (
        <button key={c.hex} onClick={() => { onPick(c.hex); onClose(); }} title={c.name}
          style={{
            width: 30, height: 30, borderRadius: 8, background: c.hex, cursor: "pointer",
            border: current === c.hex ? "3px solid var(--ink)" : "2px solid rgba(0,0,0,.12)",
            boxShadow: current === c.hex ? "0 0 0 2px var(--paper) inset" : "none",
          }} />
      ))}
    </div>
  );
}

function HabitCard({ habit, view, soft, chain, onToggle, onRename, onColor, onDelete }) {
  const doneSet = React.useMemo(() => new Set(Object.keys(habit.done || {})), [habit.done]);
  const cur = window.currentStreak(doneSet);
  const best = window.bestStreak(doneSet);
  const pct = window.completionPct(doneSet);
  const total = window.yearCount(doneSet);
  const todayKey = window.keyOf(window.today());
  const doneToday = doneSet.has(todayKey);

  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(habit.name);
  const [showColors, setShowColors] = React.useState(false);
  const [monthRef, setMonthRef] = React.useState(() => window.today());

  const commitName = () => { setEditing(false); const v = draft.trim(); if (v) onRename(habit.id, v); else setDraft(habit.name); };

  const markToday = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    onToggle(habit.id, todayKey, r.left + r.width / 2, r.top + r.height / 2, !doneToday);
  };

  const shadow = soft ? "0 6px 20px rgba(28,22,16,.08)" : "5px 6px 0 var(--ink)";
  const border = soft ? "1.5px solid var(--hairline)" : "2.5px solid var(--ink)";

  return (
    <section style={{
      background: "var(--paper)", border, borderRadius: soft ? 18 : 16,
      boxShadow: shadow, padding: "22px 24px 24px", position: "relative",
    }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
        <div style={{ position: "relative" }}>
          <button onClick={(e) => { e.stopPropagation(); setShowColors(v => !v); }}
            title="Change color"
            style={{
              width: 42, height: 42, borderRadius: 11, background: habit.color,
              border: "2.5px solid var(--ink)", boxShadow: soft ? "none" : "2px 2px 0 var(--ink)",
              cursor: "pointer", color: "#fff", fontFamily: "'Anton',sans-serif", fontSize: 22,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
            {habit.name.trim().charAt(0).toUpperCase() || "?"}
          </button>
          {showColors && <ColorPopover current={habit.color} onPick={(c) => onColor(habit.id, c)} onClose={() => setShowColors(false)} />}
        </div>

        <div style={{ flex: 1, minWidth: 160 }}>
          {editing ? (
            <input autoFocus value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => { if (e.key === "Enter") commitName(); if (e.key === "Escape") { setDraft(habit.name); setEditing(false); } }}
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22,
                border: "none", borderBottom: "2px solid var(--ink)", background: "transparent",
                color: "var(--ink)", width: "100%", outline: "none", padding: "0 0 2px",
              }} />
          ) : (
            <h3 onClick={() => { setDraft(habit.name); setEditing(true); }}
              title="Click to rename"
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22,
                margin: 0, cursor: "text", color: "var(--ink)", lineHeight: 1.1,
              }}>{habit.name}</h3>
          )}
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4, fontWeight: 500 }}>
            {cur > 0
              ? <span><b style={{ color: habit.color }}>{cur}</b> day chain{cur >= best && best > 1 ? " — your best ever!" : ""}</span>
              : <span>Chain broken — start a new one today.</span>}
          </div>
        </div>

        {/* stats */}
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <StatChip value={cur} label="Current" color={habit.color} big />
          <div style={{ width: 1.5, height: 38, background: "var(--hairline)" }} />
          <StatChip value={best} label="Best" />
          <StatChip value={pct + "%"} label="Year" />
        </div>

        <button onClick={() => onDelete(habit.id)} title="Delete habit"
          style={{
            position: "absolute", top: 14, right: 14, width: 26, height: 26, borderRadius: 7,
            border: "none", background: "transparent", color: "var(--ink-soft)", cursor: "pointer",
            fontSize: 17, lineHeight: 1, opacity: .55,
          }}>✕</button>
      </div>

      {/* mark today */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0 16px" }}>
        <button onClick={markToday} style={{
          fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14.5,
          padding: "11px 20px", borderRadius: 11, cursor: "pointer",
          border: "2.5px solid var(--ink)",
          background: doneToday ? habit.color : "var(--paper)",
          color: doneToday ? "#fff" : "var(--ink)",
          boxShadow: soft ? "none" : "3px 3px 0 var(--ink)",
          display: "flex", alignItems: "center", gap: 9, transition: "transform .08s",
        }}>
          <span style={{
            width: 18, height: 18, borderRadius: 5, display: "inline-flex", alignItems: "center", justifyContent: "center",
            border: doneToday ? "2px solid #fff" : "2px solid var(--ink)", fontSize: 12, fontWeight: 900,
          }}>{doneToday ? "✓" : ""}</span>
          {doneToday ? "Done today" : "Mark today"}
        </button>
        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "var(--ink-soft)", fontWeight: 500 }}>
          {total} days this year
        </span>
      </div>

      {/* calendar */}
      <div style={{ borderTop: "1.5px solid var(--hairline)", paddingTop: 18 }}>
        <window.Calendar
          view={view} done={doneSet} color={habit.color} chain={chain}
          monthRef={monthRef}
          onMonthChange={(dir) => setMonthRef(r => new Date(r.getFullYear(), r.getMonth() + dir, 1))}
          onToggle={(key, x, y, willMark) => onToggle(habit.id, key, x, y, willMark)}
        />
      </div>
    </section>
  );
}

Object.assign(window, { HabitCard });
