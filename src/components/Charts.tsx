export function SkillRadarChart({
  axes,
}: {
  axes: { label: string; value: number }[];
}) {
  const size = 240;
  const center = size / 2;
  const radius = 78;
  const count = axes.length;

  const pointAt = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (pct / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const rings = [25, 50, 75, 100];
  const dataPoints = axes
    .map((a, idx) => {
      const pt = pointAt(idx, Math.max(8, Math.min(100, a.value)));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Skill readiness radar chart"
        className="max-w-full"
      >
        {rings.map((ring) => {
          const pts = axes
            .map((_, idx) => {
              const p = pointAt(idx, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {axes.map((_, idx) => {
          const outer = pointAt(idx, 100);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={dataPoints}
          fill="rgba(109, 40, 217, 0.16)"
          stroke="#6D28D9"
          strokeWidth="2"
        />

        {axes.map((a, idx) => {
          const pt = pointAt(idx, Math.max(8, Math.min(100, a.value)));
          const labelPt = pointAt(idx, 124);
          return (
            <g key={a.label}>
              <circle cx={pt.x} cy={pt.y} r="3.5" fill="#5B21B6" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-600 text-[10px] font-medium"
              >
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ReadinessRing({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="flex items-center gap-4">
      <svg width="104" height="104" viewBox="0 0 104 104" className="shrink-0">
        <circle
          cx="52"
          cy="52"
          r={r}
          fill="none"
          stroke="#EDE9FE"
          strokeWidth="9"
        />
        <circle
          cx="52"
          cy="52"
          r={r}
          fill="none"
          stroke="#6D28D9"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 52 52)"
        />
        <text
          x="52"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-slate-900 font-display text-xl font-bold tabular-nums"
        >
          {clamped}%
        </text>
      </svg>
      <div>
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
          Calculated from your profile, roadmap milestones, skill gaps, and project progress.
        </p>
      </div>
    </div>
  );
}
