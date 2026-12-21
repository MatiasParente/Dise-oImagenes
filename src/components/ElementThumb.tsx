import { LineStyle, ShapeKind, StickerKind } from '../types/studio';

export function ShapeThumb({ shape, color = '#FF5A36' }: { shape: ShapeKind; color?: string }) {
  return (
    <svg viewBox="0 0 64 48" className="h-9 w-11" aria-hidden="true">
      {shape === 'rect' && <rect x="10" y="9" width="44" height="30" fill={color} />}
      {shape === 'rounded' && <rect x="10" y="9" width="44" height="30" rx="9" fill={color} />}
      {shape === 'circle' && <circle cx="32" cy="24" r="16" fill={color} />}
      {shape === 'triangle' && <polygon points="32,7 53,41 11,41" fill={color} />}
      {shape === 'diamond' && <polygon points="32,5 53,24 32,43 11,24" fill={color} />}
      {shape === 'arch' && <path d="M16 42 V24 A16 16 0 0 1 48 24 V42 Z" fill={color} />}
      {shape === 'hexagon' && <polygon points="32,5 50,15 50,33 32,43 14,33 14,15" fill={color} />}
      {shape === 'star' && (
        <polygon
          points="32,5 37.5,17.5 51,18.8 40.8,27.8 43.8,41 32,33.8 20.2,41 23.2,27.8 13,18.8 26.5,17.5"
          fill={color}
        />
      )}
      {shape === 'blob' && (
        <path
          d="M32 6 C50 4 56 18 52 29 C49 42 30 46 18 38 C7 31 11 10 32 6 Z"
          fill={color}
        />
      )}
      {shape === 'pentagon' && (
        <polygon points="32,5 52,20 44,42 20,42 12,20" fill={color} />
      )}
      {shape === 'parallelogram' && (
        <polygon points="18,9 55,9 46,39 9,39" fill={color} />
      )}
      {shape === 'pill' && (
        <rect x="7" y="13" width="50" height="22" rx="11" fill={color} />
      )}
      {shape === 'cross' && (
        <path d="M25,6 H39 V17 H50 V31 H39 V42 H25 V31 H14 V17 H25 Z" fill={color} />
      )}
      {shape === 'heart' && (
        <path
          d="M32 41 C14 30 10 18 18 11 C24 6 30 10 32 15 C34 10 40 6 46 11 C54 18 50 30 32 41 Z"
          fill={color}
        />
      )}
      {shape === 'ring' && (
        <circle cx="32" cy="24" r="14" fill="none" stroke={color} strokeWidth="6" />
      )}
    </svg>
  );
}

export function StickerThumb({
  sticker,
  color = '#FFB800',
  secondary = '#1F1A17',
}: {
  sticker: StickerKind;
  color?: string;
  secondary?: string;
}) {
  return (
    <svg viewBox="0 0 64 48" className="h-9 w-12" aria-hidden="true">
      {sticker === 'starburst' && (
        <>
          <path
            d="M32 3 L36 10 L44 6 L45 14 L53 14 L50 22 L56 26 L50 32 L52 40 L44 39 L40 45 L32 41 L24 45 L20 39 L12 40 L14 32 L8 26 L14 22 L11 14 L19 14 L20 6 L28 10 Z"
            fill={color}
          />
          <text
            x="32"
            y="28"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill={secondary}
            fontFamily="system-ui, sans-serif"
          >
            NEW
          </text>
        </>
      )}
      {sticker === 'tape' && (
        <polygon
          points="8,16 56,14 58,24 56,34 8,35 6,25"
          fill="#F0DC9A"
          opacity="0.92"
          stroke="#C8B064"
          strokeWidth="1"
          transform="rotate(-7 32 24)"
        />
      )}
      {sticker === 'arrow_curved' && (
        <g fill="none" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 37 Q26 8 51 22" />
          <path d="M41 12 L52 22 L38 28" />
        </g>
      )}
      {sticker === 'sparkles' && (
        <>
          <path d="M27 8 Q30 22 44 25 Q30 28 27 42 Q24 28 10 25 Q24 22 27 8 Z" fill={color} />
          <path d="M49 7 Q50.5 13 56 14.5 Q50.5 16 49 22 Q47.5 16 42 14.5 Q47.5 13 49 7 Z" fill="#FF5A36" />
        </>
      )}
      {sticker === 'burst_lines' && (
        <g stroke={color} strokeWidth="4" strokeLinecap="round">
          <line x1="16" y1="36" x2="9" y2="21" />
          <line x1="27" y1="26" x2="23" y2="8" />
          <line x1="40" y1="25" x2="45" y2="8" />
          <line x1="49" y1="35" x2="57" y2="21" />
        </g>
      )}
      {sticker === 'check_seal' && (
        <>
          <circle cx="32" cy="24" r="16" fill="#14A86B" />
          <path
            d="M23 24.5 L29 30.5 L42 17.5"
            fill="none"
            stroke="#FFFBF5"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {sticker === 'frame_corner' && (
        <g fill="none" stroke={secondary} strokeWidth="3.5" strokeLinecap="square">
          <path d="M12 18 V10 H20" />
          <path d="M44 10 H52 V18" />
          <path d="M12 30 V38 H20" />
          <path d="M44 38 H52 V30" />
        </g>
      )}
      {sticker === 'speech_bubble' && (
        <>
          <rect x="9" y="9" width="46" height="24" rx="10" fill={color} />
          <polygon points="21,32 17,42 30,32" fill={color} />
          <circle cx="24" cy="21" r="2.2" fill={secondary} />
          <circle cx="32" cy="21" r="2.2" fill={secondary} />
          <circle cx="40" cy="21" r="2.2" fill={secondary} />
        </>
      )}
      {sticker === 'scribble_underline' && (
        <path
          d="M7 29 Q22 14 34 28 T57 18"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {sticker === 'badge_ribbon' && (
        <>
          <rect x="7" y="13" width="50" height="22" rx="11" fill={secondary} />
          <circle cx="18" cy="24" r="4" fill={color} />
          <rect x="27" y="21.5" width="21" height="5" rx="2.5" fill="#FFFBF5" />
        </>
      )}
      {sticker === 'crown' && (
        <path d="M10 36 L14 14 L25 24 L32 10 L39 24 L50 14 L54 36 Z" fill={color} stroke={secondary} strokeWidth="2" strokeLinejoin="round" />
      )}
      {sticker === 'wave_band' && (
        <path d="M4 26 Q14 12 24 26 T44 26 T60 22 V38 H4 Z" fill={color} />
      )}
      {sticker === 'price_tag' && (
        <>
          <polygon points="10,16 40,16 54,24 40,32 10,32" fill={color} />
          <circle cx="18" cy="24" r="3" fill="#FFFBF5" />
        </>
      )}
      {sticker === 'swirl' && (
        <path d="M16 32 C16 14 48 12 46 27 C44 36 28 36 28 26 C28 19 37 19 36 25" fill="none" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {sticker === 'dots_cluster' && (
        <g fill={color}>
          {[14, 26, 38, 50].map((cx) =>
            [12, 24, 36].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.8" />)
          )}
        </g>
      )}
      {sticker === 'sunburst_lines' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={32 + Math.cos(rad) * 7}
                y1={24 + Math.sin(rad) * 7}
                x2={32 + Math.cos(rad) * 18}
                y2={24 + Math.sin(rad) * 18}
              />
            );
          })}
        </g>
      )}
      {sticker === 'ticket' && (
        <>
          <path d="M8 12 H56 V20 A4 4 0 0 0 56 28 V36 H8 V28 A4 4 0 0 0 8 20 Z" fill={color} />
          <line x1="22" y1="14" x2="22" y2="34" stroke={secondary} strokeWidth="2" strokeDasharray="3 3" opacity="0.5" />
        </>
      )}
      {sticker === 'cursor_click' && (
        <g>
          <polygon points="22,12 22,38 30,30 38,40 42,37 34,27 44,26" fill={secondary} />
          <line x1="15" y1="10" x2="11" y2="6" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="24" y1="6" x2="24" y2="2" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="18" x2="7" y2="18" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function LineThumb({ lineStyle, color = '#1F1A17' }: { lineStyle: LineStyle; color?: string }) {
  return (
    <svg viewBox="0 0 64 24" className="h-6 w-14" aria-hidden="true">
      {lineStyle === 'solid' && (
        <line x1="6" y1="12" x2="58" y2="12" stroke={color} strokeWidth="4" strokeLinecap="round" />
      )}
      {lineStyle === 'dashed' && (
        <line x1="6" y1="12" x2="58" y2="12" stroke={color} strokeWidth="4" strokeDasharray="9 6" strokeLinecap="round" />
      )}
      {lineStyle === 'dotted' && (
        <line x1="6" y1="12" x2="58" y2="12" stroke={color} strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" />
      )}
      {lineStyle === 'arrow_right' && (
        <>
          <line x1="6" y1="12" x2="48" y2="12" stroke={color} strokeWidth="4" strokeLinecap="round" />
          <polygon points="58,12 45,5 45,19" fill={color} />
        </>
      )}
      {lineStyle === 'double_arrow' && (
        <>
          <line x1="16" y1="12" x2="48" y2="12" stroke={color} strokeWidth="4" strokeLinecap="round" />
          <polygon points="6,12 19,5 19,19" fill={color} />
          <polygon points="58,12 45,5 45,19" fill={color} />
        </>
      )}
      {lineStyle === 'wavy' && (
        <path d="M5 12 Q12 4 19 12 T33 12 T47 12 T59 12" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {lineStyle === 'zigzag' && (
        <polyline points="5,17 14,7 23,17 32,7 41,17 50,7 59,17" fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
      )}
      {lineStyle === 'double_line' && (
        <>
          <line x1="6" y1="8.5" x2="58" y2="8.5" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="6" y1="15.5" x2="58" y2="15.5" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
