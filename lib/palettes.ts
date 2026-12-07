export type ToolMode = "fill" | "gradient" | "eraser";

export type PatternType =
  | "solid"
  | "dots"
  | "stripes"
  | "checks"
  | "stars"
  | "hearts"
  | "glitter";

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface ColorPaletteGroup {
  id: string;
  title: string;
  emoji: string;
  colors: ColorSwatch[];
}

export const PATTERN_OPTIONS: {
  id: PatternType;
  label: string;
}[] = [
  { id: "solid", label: "Solid" },
  { id: "dots", label: "Dots" },
  { id: "stripes", label: "Stripes" },
  { id: "checks", label: "Checks" },
  { id: "stars", label: "Stars" },
  { id: "hearts", label: "Hearts" },
  { id: "glitter", label: "Glitter" },
];

export const PALETTE_GROUPS: ColorPaletteGroup[] = [
  {
    id: "classic",
    title: "Classic Colors",
    emoji: "🎨",
    colors: [
      { name: "Ink Black", hex: "#111111" },
      { name: "Pure White", hex: "#FFFFFF" },
      { name: "Cherry Red", hex: "#E63946" },
      { name: "Leaf Green", hex: "#2EAD4B" },
      { name: "Royal Blue", hex: "#1D4ED8" },
      { name: "Sunny Yellow", hex: "#FACC15" },
      { name: "Hot Magenta", hex: "#EC008C" },
      { name: "Aqua Cyan", hex: "#22C7D6" },
      { name: "Tangerine", hex: "#F59E0B" },
      { name: "Grape Purple", hex: "#7E22CE" },
      { name: "Forest Green", hex: "#15803D" },
      { name: "Midnight Navy", hex: "#1E297A" },
    ],
  },
  {
    id: "beach",
    title: "Beach Day",
    emoji: "🏖️",
    colors: [
      { name: "Sunburst", hex: "#FFD13B" },
      { name: "Mango", hex: "#FFA938" },
      { name: "Coral Pink", hex: "#FF7A85" },
      { name: "Seashell", hex: "#FFF4D9" },
      { name: "Warm Sand", hex: "#DFB86C" },
      { name: "Cream Foam", hex: "#F5F2DC" },
      { name: "Seafoam", hex: "#6CD4A0" },
      { name: "Lagoon", hex: "#3CA385" },
      { name: "Sky Surf", hex: "#6AD2F2" },
      { name: "Ocean Wave", hex: "#4BA3E3" },
      { name: "Deep Tide", hex: "#4D789C" },
      { name: "Periwinkle", hex: "#B9AEF2" },
    ],
  },
  {
    id: "pastels",
    title: "Soft Pastels",
    emoji: "🌸",
    colors: [
      { name: "Blush", hex: "#FAD1D8" },
      { name: "Cotton Pink", hex: "#F7A6C1" },
      { name: "Lilac Mist", hex: "#D6C1F2" },
      { name: "Mint Cream", hex: "#CAF2D7" },
      { name: "Baby Sky", hex: "#B7E3FA" },
      { name: "Lemon Puff", hex: "#FAF3B6" },
      { name: "Peach Milk", hex: "#FAD6BE" },
      { name: "Petal Rose", hex: "#F5C6D0" },
      { name: "Dream Violet", hex: "#DEC2E8" },
      { name: "Sage Leaf", hex: "#B5DFCA" },
      { name: "Cloud Blue", hex: "#B5DDF0" },
      { name: "Soft Pear", hex: "#E1EAD0" },
    ],
  },
  {
    id: "icecream",
    title: "Ice Cream Shop",
    emoji: "🍦",
    colors: [
      { name: "Vanilla Bean", hex: "#FAEDE4" },
      { name: "Strawberry Milk", hex: "#F2E2DE" },
      { name: "Rose Gelato", hex: "#F0CFD9" },
      { name: "Mint Chip", hex: "#CBDCD9" },
      { name: "Pistachio", hex: "#D8E0DC" },
      { name: "Coconut", hex: "#EAEAEA" },
      { name: "Caramel Swirl", hex: "#E48D3C" },
      { name: "Milk Chocolate", hex: "#A37449" },
      { name: "Dark Fudge", hex: "#5C3A1B" },
      { name: "Berry Burst", hex: "#EE316B" },
      { name: "Bubblegum", hex: "#FF789B" },
      { name: "Pink Sorbet", hex: "#F7A6B7" },
    ],
  },
];

export const ALL_SWATCHES: ColorSwatch[] = PALETTE_GROUPS.flatMap(
  (group) => group.colors
);

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 122, 133];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mixColors(hexA: string, hexB: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t
  );
}

export function findColorName(hex: string): string {
  const upper = hex.toUpperCase();
  const match = ALL_SWATCHES.find((s) => s.hex.toUpperCase() === upper);
  return match ? match.name : "Custom";
}

/**
 * Generates a cheerful partner color when the user picks Gradient mode
 * without explicitly picking a different second color.
 */
export function getHarmoniousGradientPartner(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  // If very dark or white, blend toward sky/warm gold
  if (max < 45) return "#6D28D9";
  if (min > 235) return "#BAE6FD";
  // Shift channels playfully and lighten slightly
  return rgbToHex(
    Math.min(255, r * 0.65 + 95),
    Math.min(255, g * 0.75 + 70),
    Math.min(255, b * 0.55 + 115)
  );
}
