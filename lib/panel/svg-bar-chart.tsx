type Props = {
  values: number[];
  width?: number;
  height?: number;
  label?: string;
};

export function SvgBarChart({ values, width = 320, height = 120, label }: Props) {
  const max = Math.max(1, ...values);
  const barW = values.length ? width / values.length : width;
  const bars = values.map((v, i) => {
    const h = (v / max) * (height - 20);
    const x = i * barW + 4;
    const y = height - h - 10;
    return (
      <rect
        key={i}
        x={x}
        y={y}
        width={Math.max(2, barW - 8)}
        height={h}
        fill="currentColor"
        opacity={0.75}
      />
    );
  });
  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={label ?? "نمودار"}
      style={{ color: "var(--panel-fg, #111)" }}
    >
      <title>{label ?? "نمودار"}</title>
      {bars}
    </svg>
  );
}