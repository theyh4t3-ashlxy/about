export interface GeneratedPalette {
  surface0: string;
  surface100: string;
  surface200: string;
  surface300: string;
  strokeDefault: string;
  strokeEmphasis: string;
  strokeMuted: string;
  shift100: string;
  shift200: string;
  shift300: string;
  shift400: string;
  accent: string;
  accentForeground: string;
  accentText: string;
  softEmphasisBg: string;
  softEmphasisFg: string;
  contentEmphasis: string;
  contentDefault: string;
  contentMuted: string;
  contentLink: string;
  systemContrast: string;
  inverseSurface0: string;
  inverseContentEmphasis: string;
  inverseContentDefault: string;
}

const HEX_SHORT_OR_LONG = /^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

/** Normalize 3- or 6-digit hex (with or without leading #) to lowercase #rrggbb. */
export function normalizeHex(input: string): string | null {
  const match = HEX_SHORT_OR_LONG.exec(input.trim());
  if (!match) return null;
  let raw = match[1].toLowerCase();
  if (raw.length === 3) {
    raw = raw
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  return `#${raw}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex) || "#00e5ff";
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function rgbToRgba(rgb: { r: number; g: number; b: number }, alpha: number): string {
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h = Math.round(h * 60);
  }

  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hWrapped = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;

  const k = (n: number) => (n + hWrapped / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) =>
    lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x: number) => {
    const hex = Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Pick dark or light text with higher contrast against a given background hex. */
export function getAccessibleForeground(
  bgHex: string,
  darkInk = "#121215",
  lightInk = "#f7f7f8"
): string {
  return getContrastRatio(bgHex, darkInk) >= getContrastRatio(bgHex, lightInk)
    ? darkInk
    : lightInk;
}

/** Adjust lightness until color reaches minimum contrast against reference background. */
function tuneLightnessForContrast(
  h: number,
  s: number,
  startL: number,
  bgHex: string,
  minContrast: number,
  direction: "lighter" | "darker"
): string {
  let l = startL;
  for (let i = 0; i < 40; i++) {
    const candidate = hslToHex(h, s, l);
    if (getContrastRatio(candidate, bgHex) >= minContrast) {
      return candidate;
    }
    l = direction === "lighter" ? Math.min(96, l + 2.5) : Math.max(12, l - 2.5);
    if ((direction === "lighter" && l >= 96) || (direction === "darker" && l <= 12)) {
      return hslToHex(h, s, l);
    }
  }
  return hslToHex(h, s, l);
}

export function generateProceduralPalette(
  hexColor: string,
  isDark: boolean
): GeneratedPalette {
  const safeHex = normalizeHex(hexColor) || "#00e5ff";
  const { h, s, l } = hexToHsl(safeHex);
  const isNeutral = s <= 6;

  if (isDark) {
    const baseL = isNeutral ? 7 : l < 18 ? Math.max(5, Math.round(l * 0.65)) : 8;
    const surfaceS = isNeutral ? 0 : Math.min(s, 30);

    const surface0 = hslToHex(h, surfaceS, baseL);
    const surface100 = hslToHex(h, Math.round(surfaceS * 0.92), baseL + 4);
    const surface200 = hslToHex(h, Math.round(surfaceS * 0.95), baseL + 8);
    const surface300 = hslToHex(h, surfaceS, baseL + 12);

    const shiftRgb = hexToRgb(hslToHex(h, isNeutral ? 8 : Math.min(s, 45), 88));
    const shift100 = rgbToRgba(shiftRgb, 0.04);
    const shift200 = rgbToRgba(shiftRgb, 0.08);
    const shift300 = rgbToRgba(shiftRgb, 0.13);
    const shift400 = rgbToRgba(shiftRgb, 0.18);

    // Keep button accent vibrant and distinct from dark surfaces while supporting clean text contrast
    const accentS = isNeutral ? 0 : Math.max(s, 52);
    let accent = isNeutral
      ? l < 35
        ? "#e4e6eb"
        : l > 85
        ? "#d5d7dd"
        : safeHex
      : l < 32
      ? hslToHex(h, accentS, 48)
      : l > 78
      ? hslToHex(h, accentS, 60)
      : safeHex;

    if (getContrastRatio(accent, surface100) < 2.6) {
      accent = tuneLightnessForContrast(h, accentS, Math.max(l, 45), surface100, 2.8, "lighter");
    }

    const accentForeground = getAccessibleForeground(accent, "#121215", "#f7f7f8");
    const accentText = tuneLightnessForContrast(
      h,
      isNeutral ? 0 : Math.max(s, 60),
      Math.max(l, 64),
      surface100,
      4.6,
      "lighter"
    );

    const softRgb = hexToRgb(accent);
    const softEmphasisBg = rgbToRgba(softRgb, 0.24);
    const softEmphasisFg = hslToHex(h, isNeutral ? 0 : Math.min(s, 85), 92);

    const contentEmphasis = hslToHex(h, isNeutral ? 0 : 12, 96);
    const contentDefault = hslToHex(h, isNeutral ? 0 : 10, 82);
    const contentMuted = hslToHex(h, isNeutral ? 0 : 10, 62);

    return {
      surface0,
      surface100,
      surface200,
      surface300,
      strokeDefault: shift300,
      strokeEmphasis: shift400,
      strokeMuted: shift200,
      shift100,
      shift200,
      shift300,
      shift400,
      accent,
      accentForeground,
      accentText,
      softEmphasisBg,
      softEmphasisFg,
      contentEmphasis,
      contentDefault,
      contentMuted,
      contentLink: accentText,
      systemContrast: contentEmphasis,
      inverseSurface0: hslToHex(h, isNeutral ? 0 : 16, 97),
      inverseContentEmphasis: hslToHex(h, isNeutral ? 0 : 20, 12),
      inverseContentDefault: hslToHex(h, isNeutral ? 0 : 14, 28),
    };
  }

  // Light mode procedural surface calculation
  const surfaceS = isNeutral ? 0 : Math.min(s, 28);
  const surface0 = hslToHex(h, Math.round(surfaceS * 0.7), 95);
  const surface100 = hslToHex(h, Math.round(surfaceS * 0.45), 98);
  const surface200 = hslToHex(h, Math.round(surfaceS * 0.85), 90);
  const surface300 = hslToHex(h, surfaceS, 86);

  const shiftRgb = hexToRgb(hslToHex(h, isNeutral ? 10 : Math.min(s, 45), 18));
  const shift100 = rgbToRgba(shiftRgb, 0.04);
  const shift200 = rgbToRgba(shiftRgb, 0.08);
  const shift300 = rgbToRgba(shiftRgb, 0.12);
  const shift400 = rgbToRgba(shiftRgb, 0.17);

  // In light mode, darken overly bright colors (yellow/cyan/lime/pastels) enough to read clearly
  // while still honoring dark picks and avoiding saturation injection on achromatic grays.
  const accentS = isNeutral ? 0 : Math.max(s, 58);
  let accent = isNeutral
    ? l > 65
      ? "#272930"
      : safeHex
    : l > 56
    ? hslToHex(h, accentS, 42)
    : safeHex;

  if (getContrastRatio(accent, surface100) < 3.0) {
    accent = tuneLightnessForContrast(h, accentS, Math.min(l, 42), surface100, 3.2, "darker");
  }

  const accentForeground = getAccessibleForeground(accent, "#121215", "#f7f7f8");
  const accentText = tuneLightnessForContrast(
    h,
    isNeutral ? 0 : Math.max(s, 65),
    Math.min(l, 42),
    surface100,
    4.6,
    "darker"
  );

  const softRgb = hexToRgb(accent);
  const softEmphasisBg = rgbToRgba(softRgb, 0.18);
  const softEmphasisFg = hslToHex(h, isNeutral ? 0 : Math.min(s, 75), 14);

  const contentEmphasis = hslToHex(h, isNeutral ? 0 : 24, 12);
  const contentDefault = hslToHex(h, isNeutral ? 0 : 16, 28);
  const contentMuted = hslToHex(h, isNeutral ? 0 : 12, 44);

  return {
    surface0,
    surface100,
    surface200,
    surface300,
    strokeDefault: shift300,
    strokeEmphasis: shift400,
    strokeMuted: shift200,
    shift100,
    shift200,
    shift300,
    shift400,
    accent,
    accentForeground,
    accentText,
    softEmphasisBg,
    softEmphasisFg,
    contentEmphasis,
    contentDefault,
    contentMuted,
    contentLink: accentText,
    systemContrast: contentEmphasis,
    inverseSurface0: hslToHex(h, isNeutral ? 0 : 18, 12),
    inverseContentEmphasis: hslToHex(h, isNeutral ? 0 : 10, 96),
    inverseContentDefault: hslToHex(h, isNeutral ? 0 : 10, 82),
  };
}
