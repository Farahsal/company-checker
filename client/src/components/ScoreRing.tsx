type Props = {
  score: number;    // 0 to 100
  size?: number;    // width in px (40 if you leave it out)
  stroke?: number;  // line thickness (4 if you leave it out)
};
  
export function ScoreRing({ score, size = 40, stroke = 4 }: Props) {
    // Pick the color: green 80+, amber 60–79, red below 60
    const color = score >= 80 ? "#16A34A" : score >= 60 ? "#F59E0B" : "#DC2626";
  
    // Circle maths: how long the colored part of the ring should be
  
    const radius = (size - stroke) / 2;
    const fullLength = 2 * Math.PI * radius;
    const coloredLength = (score / 100) * fullLength;
  
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
        // grey background circle
        <circle cx={size / 2} cy={size / 2} r={radius} fill="white" stroke="#F1F2F6" strokeWidth={stroke} />
        // colored part
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${coloredLength} ${fullLength}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        // the number in the middle
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize={size * 0.3} fontWeight={700} fill="#111827">
          {score}
        </text>
      </svg>
    );
  }