/**
 * The Moosense cow, mid-leap, centred on its body. Shared by the results animation;
 * the logo SVG in /public draws the same cow.
 */
const INK = "#2a2438";

export function CowSprite() {
  return (
    <g stroke={INK} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
      {/* Tail */}
      <path d="M-42 -6 C-58 -12 -62 -26 -70 -30" fill="none" />
      <path d="M-74 -34 c4 -2 9 1 8 6 c-1 4 -7 6 -10 2 c-2 -3 -1 -6 2 -8 z" fill={INK} />

      {/* Back legs */}
      {[
        ["M-28 16 L-52 30", -53, 31],
        ["M-16 20 L-40 38", -41, 39],
      ].map(([d, cx, cy]) => (
        <g key={d as string}>
          <path d={d as string} strokeWidth={12} />
          <path d={d as string} stroke="#fff" strokeWidth={6.5} />
          <circle cx={cx as number} cy={cy as number} r={5.5} fill={INK} />
        </g>
      ))}

      {/* Front legs */}
      {[
        ["M24 18 L44 30 L56 24", 57, 23.5],
        ["M14 22 L32 38 L46 34", 47, 33.5],
      ].map(([d, cx, cy]) => (
        <g key={d as string}>
          <path d={d as string} fill="none" strokeWidth={12} />
          <path d={d as string} fill="none" stroke="#fff" strokeWidth={6.5} />
          <circle cx={cx as number} cy={cy as number} r={5.5} fill={INK} />
        </g>
      ))}

      {/* Body + spots */}
      <ellipse cx={0} cy={0} rx={44} ry={25} fill="#fff" />
      <clipPath id="cow-body-clip">
        <ellipse cx={0} cy={0} rx={44} ry={25} />
      </clipPath>
      <g clipPath="url(#cow-body-clip)" stroke="none" fill={INK}>
        <path d="M-30 -26 c10 4 14 14 6 22 c-8 7 -20 2 -24 -6 c-2 -6 6 -18 18 -16 z" />
        <path d="M6 -8 c8 -4 18 0 18 9 c0 8 -10 12 -17 8 c-6 -4 -7 -13 -1 -17 z" />
      </g>
      <ellipse cx={0} cy={0} rx={44} ry={25} fill="none" />

      {/* Head */}
      <g transform="translate(46 -18) rotate(10)">
        <path d="M-6 -16 q-4 -10 2 -14" fill="none" stroke="#ffe08a" strokeWidth={5.5} />
        <path d="M8 -16 q4 -10 -2 -14" fill="none" stroke="#ffe08a" strokeWidth={5.5} />
        <ellipse cx={-14} cy={-10} rx={8} ry={4.5} transform="rotate(-25 -14 -10)" fill="#fff" />
        <ellipse cx={17} cy={-10} rx={8} ry={4.5} transform="rotate(25 17 -10)" fill="#fff" />
        <path d="M-11 -14 Q1 -20 13 -14 Q16 2 12 10 H-10 Q-14 2 -11 -14 Z" fill="#fff" />
        <rect x={-12} y={4} width={26} height={15} rx={7.5} fill="#ffb3c7" />
        <circle cx={-3} cy={11} r={1.8} fill={INK} stroke="none" />
        <circle cx={5} cy={11} r={1.8} fill={INK} stroke="none" />
        <circle cx={-4} cy={-5} r={2.6} fill={INK} stroke="none" />
        <circle cx={7} cy={-5} r={2.6} fill={INK} stroke="none" />
        <circle cx={-3.3} cy={-5.8} r={0.9} fill="#fff" stroke="none" />
        <circle cx={7.7} cy={-5.8} r={0.9} fill="#fff" stroke="none" />
      </g>
    </g>
  );
}
