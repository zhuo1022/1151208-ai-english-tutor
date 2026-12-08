import type { TeacherMood } from "@/lib/chat-types";

type Props = {
  mood?: TeacherMood;
  speaking?: boolean;
  accent?: string; // 開襟衫顏色（跟著場景）
  prop?: string; // 手邊的小道具 emoji
  className?: string;
};

const INK = "#1F1A17";
const SKIN = "#FFE6D3";
const SKIN_SHADE = "#F6CDB3";
const HAIR = "#4A2E25";
const HAIR_LIGHT = "#6B4436";
const IRIS = "#7A4E3A";
const MOUTH = "#C9414F";
const TONGUE = "#F28B98";

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/**
 * Q 版虛擬老師 Mia（純 SVG，貼紙風墨線）。
 * 招牌：頭頂丸子頭插著一支鉛筆。會眨眼、說話時嘴巴會動、依心情換表情。
 */
export function Teacher({
  mood = "happy",
  speaking = false,
  accent = "#FF6B57",
  prop,
  className,
}: Props) {
  return (
    <svg viewBox="0 0 200 228" className={className} role="img" aria-label="Mia 老師">
      {/* 地上的影子 */}
      <ellipse cx="100" cy="221" rx="54" ry="5.5" fill={INK} opacity="0.12" />

      <g className="teacher-float">
        {/* ===== 後髮 ===== */}
        <path
          d="M40 108 C34 62 62 36 100 36 C138 36 166 62 160 108 C158 128 162 144 170 154 C154 162 140 156 136 144 L136 116 L64 116 L64 144 C60 156 46 162 30 154 C38 144 42 128 40 108 Z"
          fill={HAIR}
          {...line}
        />

        {/* ===== 鉛筆＋丸子頭 ===== */}
        <g transform="rotate(-24 100 26)">
          <rect x="68" y="21" width="62" height="10" rx="2" fill="#FFC93C" {...line} />
          <path d="M68 21 L56 26 L68 31 Z" fill="#F3D2A2" {...line} />
          <path d="M58.5 25 L56 26 L58.5 27 Z" fill={INK} />
          <rect x="130" y="21" width="9" height="10" rx="2" fill="#FF8FB1" {...line} />
        </g>
        <circle cx="100" cy="27" r="17" fill={HAIR} {...line} />
        <path d="M90 20 C94 15 102 14 107 17" stroke={HAIR_LIGHT} strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* ===== 身體 ===== */}
        <rect x="90" y="146" width="20" height="20" rx="6" fill={SKIN_SHADE} {...line} />
        {/* 開襟衫 */}
        <path d="M46 226 C46 190 64 168 100 166 C136 168 154 190 154 226 Z" fill={accent} {...line} />
        {/* 襯衫 V 領 */}
        <path d="M82 168 L100 198 L118 168 Z" fill="#fff" {...line} />
        <path d="M100 198 L100 226" {...line} fill="none" />
        <circle cx="107" cy="207" r="2.2" fill="#fff" stroke={INK} strokeWidth="1.8" />
        <circle cx="107" cy="218" r="2.2" fill="#fff" stroke={INK} strokeWidth="1.8" />
        {/* 蝴蝶結 */}
        <path d="M100 180 L89 174 L89 186 Z" fill="#FFC93C" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M100 180 L111 174 L111 186 Z" fill="#FFC93C" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="100" cy="180" r="3.2" fill="#FFC93C" stroke={INK} strokeWidth="2.2" />
        {/* 名牌 */}
        <rect x="114" y="196" width="30" height="14" rx="4" fill="#fff" stroke={INK} strokeWidth="2.2" />
        <text x="129" y="206.3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={INK}>
          Mia
        </text>

        {/* 開心時揮手 */}
        {mood === "excited" && (
          <g className="hand-wave">
            <path d="M144 194 C156 182 162 168 163 156" stroke={INK} strokeWidth="17" strokeLinecap="round" fill="none" />
            <path d="M144 194 C156 182 162 168 163 156" stroke={accent} strokeWidth="11" strokeLinecap="round" fill="none" />
            <circle cx="164" cy="148" r="9.5" fill={SKIN} {...line} />
          </g>
        )}

        {/* ===== 臉 ===== */}
        <path d="M50 104 C50 66 72 48 100 48 C128 48 150 66 150 104 C150 136 128 154 100 154 C72 154 50 136 50 104 Z" fill={SKIN} {...line} />

        {/* 瀏海（側分） */}
        <path
          d="M50 100 C48 66 70 46 102 46 C132 46 152 66 150 100 C144 88 136 80 126 76 C122 86 112 92 98 94 C106 86 108 78 104 70 C94 84 76 92 58 92 C54 94 52 96 50 100 Z"
          fill={HAIR}
          {...line}
        />
        <path d="M68 60 C78 53 90 50 100 51" stroke={HAIR_LIGHT} strokeWidth="4" strokeLinecap="round" fill="none" />

        <Brows mood={mood} />
        <Eyes mood={mood} />

        {/* 腮紅 */}
        <ellipse cx="67" cy="128" rx="9" ry="5.5" fill="#FF9EAA" opacity="0.65" />
        <ellipse cx="133" cy="128" rx="9" ry="5.5" fill="#FF9EAA" opacity="0.65" />
        <path d="M63 127 L65 124 M69 127 L71 124" stroke="#E86A7E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M129 127 L131 124 M135 127 L137 124" stroke="#E86A7E" strokeWidth="1.6" strokeLinecap="round" />

        {/* 鼻子 */}
        <path d="M98.5 124 Q100 126 101.5 124" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />

        <Mouth mood={mood} speaking={speaking} />

        {/* 想事情時的思考泡泡 */}
        {mood === "thinking" && !speaking && (
          <g fill="#fff" stroke={INK} strokeWidth="2.2">
            <circle cx="160" cy="78" r="4" />
            <circle cx="171" cy="62" r="6" />
            <circle cx="182" cy="42" r="9.5" />
          </g>
        )}
      </g>

      {/* 場景道具 */}
      {prop && (
        <text x="56" y="216" fontSize="26" textAnchor="middle">
          {prop}
        </text>
      )}
    </svg>
  );
}

function Brows({ mood }: { mood: TeacherMood }) {
  const lift = mood === "surprised" ? -4 : 0;
  const right = mood === "thinking" ? "M113 95 Q121 89 129 94" : "M113 99 Q121 95 129 98";
  return (
    <g stroke={HAIR} strokeWidth="3" strokeLinecap="round" fill="none" transform={`translate(0 ${lift})`}>
      <path d="M71 98 Q79 95 87 99" />
      <path d={right} />
    </g>
  );
}

function OpenEye({ cx, cy, big = false, side }: { cx: number; cy: number; big?: boolean; side: "l" | "r" }) {
  const rx = big ? 9.5 : 8.5;
  const ry = big ? 12 : 11;
  const lash = side === "l" ? `M${cx - rx + 1} ${cy - 6} L${cx - rx - 4} ${cy - 9}` : `M${cx + rx - 1} ${cy - 6} L${cx + rx + 4} ${cy - 9}`;
  return (
    <g className="eye-blink">
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={INK} />
      <ellipse cx={cx} cy={cy + 3.5} rx={rx - 2.8} ry={ry - 5.5} fill={IRIS} />
      <circle cx={cx + 3} cy={cy - 4.5} r={big ? 3.8 : 3.3} fill="#fff" />
      <circle cx={cx - 3} cy={cy + 4.5} r="1.6" fill="#fff" />
      <path d={lash} stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

function HappyEye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      d={`M${cx - 9} ${cy + 3} Q${cx} ${cy - 8} ${cx + 9} ${cy + 3}`}
      stroke={INK}
      strokeWidth="3.6"
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Eyes({ mood }: { mood: TeacherMood }) {
  switch (mood) {
    case "excited":
      return (
        <>
          <HappyEye cx={79} cy={113} />
          <HappyEye cx={121} cy={113} />
        </>
      );
    case "encouraging": // 眨一隻眼
      return (
        <>
          <OpenEye cx={79} cy={113} side="l" />
          <HappyEye cx={121} cy={113} />
        </>
      );
    case "surprised":
      return (
        <>
          <OpenEye cx={79} cy={112} big side="l" />
          <OpenEye cx={121} cy={112} big side="r" />
        </>
      );
    case "thinking": // 眼睛往右上看
      return (
        <>
          <OpenEye cx={82} cy={110} side="l" />
          <OpenEye cx={124} cy={110} side="r" />
        </>
      );
    default:
      return (
        <>
          <OpenEye cx={79} cy={113} side="l" />
          <OpenEye cx={121} cy={113} side="r" />
        </>
      );
  }
}

function Mouth({ mood, speaking }: { mood: TeacherMood; speaking: boolean }) {
  const outline = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (speaking) {
    return (
      <g className="mouth-talk">
        <ellipse cx="100" cy="137" rx="8" ry="6.5" fill={MOUTH} {...outline} />
        <ellipse cx="100" cy="140" rx="4.5" ry="2.2" fill={TONGUE} />
      </g>
    );
  }
  switch (mood) {
    case "thinking":
      return <path d="M94 138 Q100 135 106 138" fill="none" {...outline} />;
    case "surprised":
      return <ellipse cx="100" cy="138" rx="5" ry="6" fill={MOUTH} {...outline} />;
    case "encouraging":
      return <path d="M90 134 Q100 143 110 134" fill="none" {...outline} />;
    default:
      return (
        <g>
          <path d="M89 133 Q100 147 111 133 Q100 136 89 133 Z" fill={MOUTH} {...outline} />
          <path d="M95 141 Q100 138 105 141 Q100 143.5 95 141 Z" fill={TONGUE} />
        </g>
      );
  }
}
