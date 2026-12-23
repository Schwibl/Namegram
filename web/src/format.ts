export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

export function compactCount(value: number): string {
  if (value <= 9999) return formatCount(value);
  if (value < 100000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(value / 1000)}k`;
}
