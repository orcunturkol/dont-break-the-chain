// calendar.jsx — three calendar views with optional "chain link" connectors.
// <Calendar view done color onToggle monthRef onMonthChange chain />
// done: Set of "YYYY-MM-DD"; onToggle(key, x, y, willMark) fires on a markable cell.
// chain: when true, consecutive completed days are joined by a colored neck.

const calStyles = {
  cellBase: {
    boxSizing: "border-box",
    cursor: "pointer",
    transition: "transform .08s ease, background .12s ease",
    border: "1.5px solid var(--ink)",
    position: "relative",
  },
};

function isFuture(d) { return window.startOfDay(d) > window.today(); }
function isToday(d) { return window.keyOf(window.startOfDay(d)) === window.keyOf(window.today()); }

// ---------- shared cell ----------
function DayCell({ date, done, color, onToggle, size, radius, showNum, dim, gap, connectRight, connectDown }) {
  const key = window.keyOf(date);
  const marked = done.has(key);
  const future = isFuture(date);
  const td = isToday(date);
  const [pop, setPop] = React.useState(false);

  const handle = (e) => {
    if (future) return;
    const r = e.currentTarget.getBoundingClientRect();
    onToggle(key, r.left + r.width / 2, r.top + r.height / 2, !marked);
    if (!marked) { setPop(true); setTimeout(() => setPop(false), 180); }
  };

  let bg = "var(--cell-empty)";
  let bd = "var(--cell-border)";
  let col = "var(--ink-soft)";
  if (marked) { bg = color; bd = color; col = "#fff"; }
  if (future) { bg = "transparent"; bd = "var(--cell-future)"; col = "var(--cell-future)"; }

  const neck = Math.max(4, Math.round(size * 0.44));
  const g = (gap || 0) + 4;

  return (
    <button
      onClick={handle}
      disabled={future}
      title={future ? "" : key}
      style={{
        ...calStyles.cellBase,
        width: size, height: size, borderRadius: radius,
        background: bg, borderColor: bd, borderWidth: td ? 2.5 : 1.5,
        boxShadow: td && !marked ? "0 0 0 2px var(--paper), 0 0 0 4px var(--ink)" : "none",
        outline: td && marked ? "2.5px solid var(--ink)" : "none",
        outlineOffset: td && marked ? "1.5px" : 0,
        color: col,
        cursor: future ? "default" : "pointer",
        opacity: dim && !marked ? 0.55 : 1,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 600,
        fontSize: showNum ? Math.round(size * 0.34) : 0,
        transform: pop ? "scale(1.22)" : "scale(1)",
        padding: 0, lineHeight: 1, zIndex: 2,
      }}
    >
      {marked && connectRight && (
        <span aria-hidden style={{
          position: "absolute", left: "100%", marginLeft: -2, top: "50%",
          transform: "translateY(-50%)", width: g, height: neck,
          background: color, borderRadius: 2, zIndex: -1,
        }} />
      )}
      {marked && connectDown && (
        <span aria-hidden style={{
          position: "absolute", top: "100%", marginTop: -2, left: "50%",
          transform: "translateX(-50%)", height: g, width: neck,
          background: color, borderRadius: 2, zIndex: -1,
        }} />
      )}
      {showNum ? date.getDate() : ""}
    </button>
  );
}

// ---------- YEAR (contribution grid) ----------
function YearView({ done, color, onToggle, chain }) {
  const ref = window.today();
  const year = ref.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const gridStart = window.addDays(start, -start.getDay());

  const weeks = [];
  const monthLabels = [];
  let cur = new Date(gridStart);
  let col = 0;
  while (cur <= end || cur.getDay() !== 0) {
    const week = [];
    for (let r = 0; r < 7; r++) {
      const d = new Date(cur);
      const inYear = d >= start && d <= end;
      week.push({ date: d, inYear });
      if (inYear && d.getDate() === 1) monthLabels.push({ col, month: d.getMonth() });
      cur = window.addDays(cur, 1);
    }
    weeks.push(week);
    col++;
    if (cur > end && cur.getDay() === 0) break;
  }

  const CELL = 14, GAP = 3.5;
  const colW = CELL + GAP;

  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div style={{ display: "inline-block", minWidth: "100%" }}>
        <div style={{ position: "relative", height: 16, marginLeft: 18, marginBottom: 2 }}>
          {monthLabels.map((m, i) => (
            <span key={i} style={{
              position: "absolute", left: m.col * colW,
              fontFamily: "'Space Grotesk', sans-serif", fontSize: 10.5, fontWeight: 600,
              color: "var(--ink-soft)", letterSpacing: ".02em",
            }}>{window.MONTHS_SHORT[m.month]}</span>
          ))}
        </div>
        <div style={{ display: "flex", gap: GAP }}>
          <div style={{ display: "flex", flexDirection: "column", gap: GAP, marginRight: 4, width: 14 }}>
            {window.DOW.map((d, i) => (
              <span key={i} style={{
                height: CELL, lineHeight: CELL + "px", fontSize: 9, fontWeight: 600,
                color: "var(--ink-soft)", fontFamily: "'Space Grotesk', sans-serif", textAlign: "right",
                opacity: i % 2 === 1 ? 1 : 0,
              }}>{window.DOW_FULL[i]}</span>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: "flex", flexDirection: "column", gap: GAP }}>
              {week.map((c, ri) => {
                if (!c.inYear) return <div key={ri} style={{ width: CELL, height: CELL }} />;
                const below = ri < 6 ? week[ri + 1] : null;
                const connectDown = chain && below && below.inYear &&
                  done.has(window.keyOf(c.date)) && done.has(window.keyOf(below.date));
                return (
                  <DayCell key={ri} date={c.date} done={done} color={color}
                    onToggle={onToggle} size={CELL} radius={chain ? 4.5 : 3.5} showNum={false}
                    gap={GAP} connectDown={connectDown} />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- MONTH ----------
function MonthView({ done, color, onToggle, monthRef, onMonthChange, chain }) {
  const y = monthRef.getFullYear(), m = monthRef.getMonth();
  const first = new Date(y, m, 1);
  const daysIn = new Date(y, m + 1, 0).getDate();
  const lead = first.getDay();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= daysIn; d++) cells.push(new Date(y, m, d));
  while (cells.length % 7 !== 0) cells.push(null);

  const CELL = 56, GAP = 6;
  const canNext = new Date(y, m + 1, 1) <= window.today();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <button onClick={() => onMonthChange(-1)} style={navBtn}>‹</button>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16, letterSpacing: ".01em" }}>
          {window.MONTHS[m]} {y}
        </div>
        <button onClick={() => canNext && onMonthChange(1)} style={{ ...navBtn, opacity: canNext ? 1 : 0.3, cursor: canNext ? "pointer" : "default" }}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, " + CELL + "px)", gap: GAP, justifyContent: "center" }}>
        {window.DOW_FULL.map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, fontWeight: 700, color: "var(--ink-soft)", paddingBottom: 2, textTransform: "uppercase", letterSpacing: ".04em" }}>{d}</div>
        ))}
        {cells.map((c, i) => {
          if (!c) return <div key={i} style={{ width: CELL, height: CELL }} />;
          const rightInRow = (i + 1) % 7 !== 0;
          const next = cells[i + 1];
          const connectRight = chain && rightInRow && next &&
            done.has(window.keyOf(c)) && done.has(window.keyOf(next));
          return (
            <DayCell key={i} date={c} done={done} color={color} onToggle={onToggle}
              size={CELL} radius={chain ? 14 : 10} showNum={true} gap={GAP} connectRight={connectRight} />
          );
        })}
      </div>
    </div>
  );
}

// ---------- WEEKS (rolling) ----------
function WeeksView({ done, color, onToggle, chain }) {
  const ref = window.today();
  const NUM = 9;
  const weekStartOfToday = window.addDays(ref, -ref.getDay());
  const rows = [];
  for (let w = NUM - 1; w >= 0; w--) {
    const ws = window.addDays(weekStartOfToday, -w * 7);
    const days = [];
    for (let i = 0; i < 7; i++) days.push(window.addDays(ws, i));
    rows.push(days);
  }
  const CELL = 46, GAP = 7;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, " + CELL + "px)", gap: GAP, justifyContent: "center", marginBottom: 6 }}>
        {window.DOW_FULL.map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontSize: 10.5, fontWeight: 700, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: ".04em" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
        {rows.map((days, ri) => (
          <div key={ri} style={{ display: "grid", gridTemplateColumns: "repeat(7, " + CELL + "px)", gap: GAP, justifyContent: "center" }}>
            {days.map((d, di) => {
              const next = di < 6 ? days[di + 1] : null;
              const connectRight = chain && next &&
                done.has(window.keyOf(d)) && done.has(window.keyOf(next));
              return (
                <DayCell key={di} date={d} done={done} color={color} onToggle={onToggle}
                  size={CELL} radius={chain ? 13 : 9} showNum={true} dim={isFuture(d)}
                  gap={GAP} connectRight={connectRight} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const navBtn = {
  width: 34, height: 34, borderRadius: 9, border: "2px solid var(--ink)",
  background: "var(--paper)", color: "var(--ink)", fontSize: 20, lineHeight: 1,
  cursor: "pointer", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
  display: "flex", alignItems: "center", justifyContent: "center",
  boxShadow: "2px 2px 0 var(--ink)",
};

function Calendar(props) {
  if (props.view === "year") return <YearView {...props} />;
  if (props.view === "month") return <MonthView {...props} />;
  return <WeeksView {...props} />;
}

Object.assign(window, { Calendar });
