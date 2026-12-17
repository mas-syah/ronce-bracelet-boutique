import { BEAD_COLORS, SIZES, cleanName, type BraceletDesign } from "@/lib/bracelet";

const CX = 160;
const CY = 150;
const R = 104;

function charmShape(charm: BraceletDesign["charm"]) {
  if (charm === "hati") {
    return (
      <path
        d="M0 9 C -14 -2 -8 -14 0 -6 C 8 -14 14 -2 0 9 Z"
        fill="oklch(0.62 0.17 30)"
        stroke="oklch(0.45 0.14 30)"
        strokeWidth="1"
      />
    );
  }
  if (charm === "bintang") {
    return (
      <path
        d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L7.5 10.5 L0 6 L-7.5 10.5 L-5.5 2 L-12 -3.5 L-3.5 -4 Z"
        fill="oklch(0.84 0.14 88)"
        stroke="oklch(0.62 0.13 80)"
        strokeWidth="1"
      />
    );
  }
  if (charm === "bunga") {
    return (
      <g>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx="0" cy="-6.5" r="5" fill="oklch(0.85 0.08 350)" transform={`rotate(${a})`} />
        ))}
        <circle r="3.6" fill="oklch(0.84 0.14 88)" />
      </g>
    );
  }
  return null;
}

export function BraceletPreview({ design }: { design: BraceletDesign }) {
  const total = SIZES.find((s) => s.id === design.size)?.beads ?? 22;
  const letters = cleanName(design.name).split("");
  const hexes = design.colors.map(
    (id) => BEAD_COLORS.find((c) => c.id === id)?.hex ?? "#F6EFE3",
  );
  const step = 360 / total;
  // Manik huruf berjajar di bagian atas, terbaca dari kiri ke kanan.
  const firstLetterAngle = -((letters.length - 1) / 2) * step;
  const beadR = Math.min(15, (Math.PI * R) / total - 0.6);

  const beads: { angle: number; letter?: string; fill: string }[] = [];
  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i];
    if (letter) beads.push({ angle: firstLetterAngle + i * step, letter, fill: "#FFFDF8" });
  }
  const rest = total - letters.length;
  for (let i = 0; i < rest; i++) {
    const angle = firstLetterAngle + (letters.length + i) * step;
    beads.push({ angle, fill: hexes[i % Math.max(hexes.length, 1)] ?? "#F6EFE3" });
  }

  return (
    <svg
      viewBox="0 0 320 320"
      role="img"
      aria-label="Pratinjau gelang yang sedang dirancang"
      className="h-auto w-full"
    >
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="oklch(0.8 0.03 75)" strokeWidth="2" />
      {design.charm !== "none" && (
        <g transform={`translate(${CX} ${CY + R + beadR + 16})`}>
          <line x1="0" y1={-beadR - 6} x2="0" y2="-10" stroke="oklch(0.7 0.05 80)" strokeWidth="2" />
          <g transform="scale(1.25)">{charmShape(design.charm)}</g>
        </g>
      )}
      {beads.map((bead, i) => {
        const rad = (bead.angle * Math.PI) / 180;
        const x = CX + R * Math.sin(rad);
        const y = CY - R * Math.cos(rad);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${bead.angle})`}>
            <circle r={beadR} fill={bead.fill} stroke="oklch(0.27 0.055 350 / 0.22)" strokeWidth="1" />
            <ellipse
              cx={-beadR * 0.3}
              cy={-beadR * 0.35}
              rx={beadR * 0.28}
              ry={beadR * 0.18}
              fill="#fff"
              opacity="0.55"
            />
            {bead.letter && (
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={beadR * 1.15}
                fontWeight="700"
                fill="oklch(0.27 0.055 350)"
                fontFamily="var(--font-sans)"
              >
                {bead.letter}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
