import type { StudioOption } from "~/data/scent-studio";

/**
 * Drawn marks for the Scent Studio's answers.
 *
 * Each stage has its own visual language, so the mark carries the question's
 * meaning rather than decorating it:
 *   feeling  — concentric rings, tightening with intensity
 *   world    — the form of the scent family itself
 *   occasion — the sun's position over a horizon
 *   trail    — how far a line carries past the frame
 */
export function StudioMark({ stage, option }: { stage: string; option: StudioOption }) {
  const a = option.accent;
  const i = option.ink;
  const key = `${stage}:${option.id}`;

  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-full w-full">
      {/* ── Feeling: rings ─────────────────────────────────────────────── */}
      {key === "feeling:powerful" ? (
        <g fill="none" stroke={a}>
          {[34, 48, 62].map((r, index) => (
            <circle key={r} cx="100" cy="104" r={r} strokeWidth={3 - index * 0.7} opacity={0.9 - index * 0.2} />
          ))}
          <circle cx="100" cy="104" r="16" fill={a} opacity="0.5" stroke="none" />
        </g>
      ) : null}

      {key === "feeling:effortless" ? (
        <g fill="none" stroke={a} strokeWidth="1">
          {[26, 48, 70, 92].map((r, index) => (
            <circle key={r} cx="100" cy="104" r={r} opacity={0.75 - index * 0.14} />
          ))}
        </g>
      ) : null}

      {key === "feeling:romantic" ? (
        <g fill="none">
          <circle cx="82" cy="104" r="48" stroke={a} strokeWidth="1.6" opacity="0.85" />
          <circle cx="118" cy="104" r="48" stroke={i} strokeWidth="1.2" opacity="0.5" />
          <circle cx="82" cy="104" r="48" fill={a} opacity="0.12" stroke="none" />
        </g>
      ) : null}

      {key === "feeling:mysterious" ? (
        <g>
          <circle cx="100" cy="104" r="62" fill={a} opacity="0.14" />
          <path
            d="M100 42 C142 76 142 132 100 166 C58 132 58 76 100 42 Z"
            fill="none"
            stroke={a}
            strokeWidth="1.6"
            opacity="0.85"
          />
          <circle cx="100" cy="104" r="6" fill={i} opacity="0.7" />
        </g>
      ) : null}

      {/* ── World: the family's own form ───────────────────────────────── */}
      {key === "world:citrus" ? (
        <g stroke={a}>
          <circle cx="100" cy="104" r="34" fill={a} fillOpacity="0.16" strokeWidth="1.5" />
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2;
            const round = (value: number) => Math.round(value * 100) / 100;
            return (
              <line
                key={index}
                x1={round(100 + Math.cos(angle) * 44)}
                y1={round(104 + Math.sin(angle) * 44)}
                x2={round(100 + Math.cos(angle) * 68)}
                y2={round(104 + Math.sin(angle) * 68)}
                strokeWidth={index % 3 === 0 ? 1.6 : 0.8}
                opacity={index % 3 === 0 ? 0.85 : 0.4}
              />
            );
          })}
        </g>
      ) : null}

      {key === "world:florals" ? (
        <g>
          {[-30, 0, 30].map((rotation, index) => (
            <ellipse
              key={rotation}
              cx="100"
              cy="104"
              rx="26"
              ry="62"
              transform={`rotate(${rotation} 100 104)`}
              fill={a}
              fillOpacity={index === 1 ? 0.16 : 0.08}
              stroke={a}
              strokeWidth={index === 1 ? 1.5 : 0.9}
              strokeOpacity="0.7"
            />
          ))}
        </g>
      ) : null}

      {key === "world:woods" ? (
        <g>
          {[52, 80, 108, 136].map((x, index) => (
            <rect
              key={x}
              x={x}
              y="44"
              width={index % 2 === 0 ? 14 : 7}
              height="120"
              fill={a}
              opacity={index % 2 === 0 ? 0.32 : 0.16}
            />
          ))}
          <path d="M40 104 H168" stroke={i} strokeWidth="1.2" opacity="0.45" />
        </g>
      ) : null}

      {key === "world:spices" ? (
        <g fill="none" stroke={a}>
          {[28, 46, 64].map((r, index) => (
            <circle key={r} cx="100" cy="104" r={r} strokeWidth="1.1" strokeDasharray={index === 1 ? "3 7" : "2 9"} opacity="0.8" />
          ))}
          <circle cx="100" cy="104" r="12" fill={a} opacity="0.45" stroke="none" />
        </g>
      ) : null}

      {/* ── Occasion: the sun over a horizon ───────────────────────────── */}
      {key === "occasion:everyday" ? (
        <g>
          <circle cx="100" cy="76" r="30" fill={a} opacity="0.3" />
          <path d="M28 146 H172" stroke={i} strokeWidth="1.3" opacity="0.5" />
        </g>
      ) : null}

      {key === "occasion:special" ? (
        <g>
          <circle cx="100" cy="72" r="30" fill={a} opacity="0.35" />
          {Array.from({ length: 10 }, (_, index) => {
            const angle = (index / 10) * Math.PI * 2;
            const round = (value: number) => Math.round(value * 100) / 100;
            return (
              <line
                key={index}
                x1={round(100 + Math.cos(angle) * 38)}
                y1={round(72 + Math.sin(angle) * 38)}
                x2={round(100 + Math.cos(angle) * 54)}
                y2={round(72 + Math.sin(angle) * 54)}
                stroke={a}
                strokeWidth="1.2"
                opacity="0.6"
              />
            );
          })}
          <path d="M28 146 H172" stroke={i} strokeWidth="1.3" opacity="0.5" />
        </g>
      ) : null}

      {key === "occasion:evening" ? (
        <g>
          <path d="M70 146 A 30 30 0 0 1 130 146 Z" fill={a} opacity="0.4" />
          <path d="M28 146 H172" stroke={i} strokeWidth="1.3" opacity="0.6" />
          {[100, 118, 136].map((y, index) => (
            <path key={y} d={`M${40 + index * 10} ${y} H${160 - index * 10}`} stroke={a} strokeWidth="0.8" opacity="0.4" />
          ))}
        </g>
      ) : null}

      {key === "occasion:gifting" ? (
        <g>
          <rect x="58" y="70" width="84" height="76" fill={a} opacity="0.2" />
          <rect x="58" y="70" width="84" height="76" fill="none" stroke={a} strokeWidth="1.4" opacity="0.8" />
          <path d="M100 70 V146 M58 100 H142" stroke={i} strokeWidth="1.2" opacity="0.55" />
        </g>
      ) : null}

      {/* ── Trail: how far the line carries ────────────────────────────── */}
      {key === "trail:softly" ? (
        <g>
          <path d="M62 104 H108" stroke={a} strokeWidth="2" opacity="0.8" />
          {[120, 132, 142].map((x, index) => (
            <circle key={x} cx={x} cy="104" r={2.4 - index * 0.5} fill={a} opacity={0.6 - index * 0.16} />
          ))}
        </g>
      ) : null}

      {key === "trail:confidently" ? (
        <g>
          <path d="M44 104 H140" stroke={a} strokeWidth="3" opacity="0.85" />
          {[150, 160].map((x, index) => (
            <circle key={x} cx={x} cy="104" r={2.6 - index} fill={a} opacity={0.6 - index * 0.2} />
          ))}
        </g>
      ) : null}

      {key === "trail:unforgettably" ? (
        <g>
          <path d="M20 104 H210" stroke={a} strokeWidth="4" opacity="0.9" />
          <path d="M20 122 H176" stroke={a} strokeWidth="1.4" opacity="0.45" />
          <path d="M20 88 H152" stroke={a} strokeWidth="1" opacity="0.3" />
        </g>
      ) : null}
    </svg>
  );
}
