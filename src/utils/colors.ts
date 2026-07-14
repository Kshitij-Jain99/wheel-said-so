export function createRandomColor() {
  const hue = Math.floor(Math.random() * 360);
  const saturation = 68 + Math.floor(Math.random() * 18);
  const lightness = 48 + Math.floor(Math.random() * 10);

  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}
