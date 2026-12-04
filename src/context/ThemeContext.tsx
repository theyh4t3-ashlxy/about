import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import { themePresets, legacyPresetIdMap, FoundationThemePreset } from "../data/themes";
import {
  generateProceduralPalette,
  getAccessibleForeground,
  hexToRgb,
  normalizeHex,
  rgbToRgba,
} from "../utils/color";
import { avatarPresets } from "../data/avatars";
import { isValidSwitchSound, playTactileClick, SwitchSound } from "../utils/audio";
import { safeGetItem, safeReadJson, safeRemoveItem, safeSetItem } from "../utils/storage";

export type ThemeMode = "auto" | "light" | "dark";
export type TabId = "telemetry" | "projects" | "media" | "bugs";
export type SettingsTab = "preferences" | "lab";
export type InterfaceFont = "sans" | "extended" | "mono";

export interface CustomizationSnapshot {
  mode: ThemeMode;
  presetId: string;
  customColor: string;
  isCustom: boolean;
  showHalloweenBg: boolean;
  isScanlinesEnabled: boolean;
  startupTab: TabId;
  textScale: number;
  strokeWeight: 1 | 1.5;
  interfaceFont: InterfaceFont;
  reduceMotion: boolean;
}

export const moodPresets = [
  "vibe coding",
  "at school",
  "chilling",
  "listening to music",
  "tweaking dotfiles",
  "playing games",
  "afk",
  "offline",
];

const STORAGE_KEY = "about-theme-config-v4";
const AVATAR_STORAGE_KEY = "about-avatar-config-v1";
const SOUND_STORAGE_KEY = "about-sound-config-v1";
const SCANLINES_STORAGE_KEY = "about-scanlines-config-v1";
const MOOD_STORAGE_KEY = "about-status-mood-v2";
const LAB_STORAGE_KEY = "about-lab-config-v1";
const PENDING_REBOOT_KEY = "about-pending-reboot-v1";
const BOOT_META_KEY = "about-boot-meta-v1";

const DEFAULT_PRESET_ID = "foundation-blue";
const DEFAULT_CUSTOM_COLOR = "#00e5ff";

export const DEFAULT_SNAPSHOT: CustomizationSnapshot = {
  mode: "auto",
  presetId: DEFAULT_PRESET_ID,
  customColor: DEFAULT_CUSTOM_COLOR,
  isCustom: false,
  showHalloweenBg: false,
  isScanlinesEnabled: false,
  startupTab: "telemetry",
  textScale: 1,
  strokeWeight: 1,
  interfaceFont: "sans",
  reduceMotion: false,
};

function isValidMode(val: unknown): val is ThemeMode {
  return val === "auto" || val === "light" || val === "dark";
}

export function isValidTab(val: unknown): val is TabId {
  return (
    val === "telemetry" ||
    val === "projects" ||
    val === "media" ||
    val === "bugs"
  );
}

export function canUseHalloweenBg(snap: {
  isCustom: boolean;
  presetId: string;
}): boolean {
  return !snap.isCustom && snap.presetId === "halloween";
}

export function isValidInterfaceFont(val: unknown): val is InterfaceFont {
  return val === "sans" || val === "extended" || val === "mono";
}

export function sanitizePresetId(raw: unknown): string {
  if (typeof raw !== "string") return DEFAULT_PRESET_ID;
  const trimmed = raw.trim();
  const mapped = legacyPresetIdMap[trimmed] || trimmed;
  return themePresets.some((p) => p.id === mapped) ? mapped : DEFAULT_PRESET_ID;
}

export function sanitizeTextScale(raw: unknown): number {
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(num)) return 1;
  const clamped = Math.min(1.15, Math.max(0.85, num));
  return Math.round(clamped * 20) / 20;
}

export function sanitizeStrokeWeight(raw: unknown): 1 | 1.5 {
  return raw === 1.5 ? 1.5 : 1;
}

export function sanitizeMood(raw: unknown): string {
  if (typeof raw !== "string") return "vibe coding";
  const cleaned = raw.trim().toLowerCase().slice(0, 40);
  return cleaned || "vibe coding";
}

export function sanitizeSnapshot(
  raw: Partial<CustomizationSnapshot> | null | undefined,
  fallback: CustomizationSnapshot = DEFAULT_SNAPSHOT
): CustomizationSnapshot {
  if (!raw || typeof raw !== "object") return { ...fallback };
  const normHex =
    typeof raw.customColor === "string" ? normalizeHex(raw.customColor) : null;
  const presetId =
    raw.presetId !== undefined ? sanitizePresetId(raw.presetId) : fallback.presetId;
  const isCustom = typeof raw.isCustom === "boolean" ? raw.isCustom : fallback.isCustom;
  const allowHalloween = canUseHalloweenBg({ isCustom, presetId });
  const requestedHalloween =
    typeof raw.showHalloweenBg === "boolean"
      ? raw.showHalloweenBg
      : fallback.showHalloweenBg;

  return {
    mode: isValidMode(raw.mode) ? raw.mode : fallback.mode,
    presetId,
    customColor: normHex || fallback.customColor,
    isCustom,
    showHalloweenBg: allowHalloween ? requestedHalloween : false,
    isScanlinesEnabled:
      typeof raw.isScanlinesEnabled === "boolean"
        ? raw.isScanlinesEnabled
        : fallback.isScanlinesEnabled,
    startupTab: isValidTab(raw.startupTab) ? raw.startupTab : fallback.startupTab,
    textScale:
      raw.textScale !== undefined ? sanitizeTextScale(raw.textScale) : fallback.textScale,
    strokeWeight:
      raw.strokeWeight !== undefined
        ? sanitizeStrokeWeight(raw.strokeWeight)
        : fallback.strokeWeight,
    interfaceFont: isValidInterfaceFont(raw.interfaceFont)
      ? raw.interfaceFont
      : fallback.interfaceFont,
    reduceMotion:
      typeof raw.reduceMotion === "boolean" ? raw.reduceMotion : fallback.reduceMotion,
  };
}

interface StoredThemeBlob {
  mode?: ThemeMode;
  presetId?: string;
  customColor?: string;
  isCustom?: boolean;
  showHalloweenBg?: boolean;
}

interface StoredLabBlob {
  startupTab?: TabId;
  textScale?: number;
  strokeWeight?: 1 | 1.5;
  interfaceFont?: InterfaceFont;
  reduceMotion?: boolean;
}

interface BootMeta {
  bootCount: number;
  lastRebootAppliedAt: string | null;
}

function readPersistedSnapshot(): CustomizationSnapshot {
  const themeSaved = safeReadJson<StoredThemeBlob>(STORAGE_KEY);
  const labSaved = safeReadJson<StoredLabBlob>(LAB_STORAGE_KEY);
  const scanSaved = safeReadJson<boolean>(SCANLINES_STORAGE_KEY);

  return sanitizeSnapshot({
    ...(themeSaved || {}),
    ...(labSaved || {}),
    isScanlinesEnabled: typeof scanSaved === "boolean" ? scanSaved : undefined,
  });
}

function writePersistedSnapshot(snap: CustomizationSnapshot): void {
  safeSetItem(
    STORAGE_KEY,
    JSON.stringify({
      mode: snap.mode,
      presetId: snap.presetId,
      customColor: snap.customColor,
      isCustom: snap.isCustom,
      showHalloweenBg: snap.showHalloweenBg,
    })
  );
  safeSetItem(
    LAB_STORAGE_KEY,
    JSON.stringify({
      startupTab: snap.startupTab,
      textScale: snap.textScale,
      strokeWeight: snap.strokeWeight,
      interfaceFont: snap.interfaceFont,
      reduceMotion: snap.reduceMotion,
    })
  );
  safeSetItem(SCANLINES_STORAGE_KEY, JSON.stringify(snap.isScanlinesEnabled));
}

interface BootInitResult {
  initialConfig: CustomizationSnapshot;
  justAppliedReboot: boolean;
  bootMeta: BootMeta;
}

let cachedBootInit: BootInitResult | null = null;

function resolveInitialBoot(): BootInitResult {
  if (cachedBootInit) return cachedBootInit;

  const base = readPersistedSnapshot();
  const pendingRaw = safeReadJson<Partial<CustomizationSnapshot>>(PENDING_REBOOT_KEY);
  const existingMeta = safeReadJson<BootMeta>(BOOT_META_KEY);
  const prevCount =
    existingMeta && typeof existingMeta.bootCount === "number" && existingMeta.bootCount >= 1
      ? existingMeta.bootCount
      : 0;

  let initialConfig = base;
  let justAppliedReboot = false;
  let lastRebootAppliedAt = existingMeta?.lastRebootAppliedAt || null;

  if (pendingRaw && typeof pendingRaw === "object") {
    initialConfig = sanitizeSnapshot(pendingRaw, base);
    writePersistedSnapshot(initialConfig);
    safeRemoveItem(PENDING_REBOOT_KEY);
    justAppliedReboot = true;
    lastRebootAppliedAt = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } else if (safeGetItem(PENDING_REBOOT_KEY) !== null) {
    // Clean up corrupted pending reboot entry
    safeRemoveItem(PENDING_REBOOT_KEY);
  }

  const bootMeta: BootMeta = {
    bootCount: prevCount + 1,
    lastRebootAppliedAt,
  };
  safeSetItem(BOOT_META_KEY, JSON.stringify(bootMeta));

  cachedBootInit = { initialConfig, justAppliedReboot, bootMeta };
  return cachedBootInit;
}

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  presetId: string;
  setPresetId: (id: string) => void;
  customColor: string;
  setCustomColor: (hex: string) => void;
  isCustom: boolean;
  setIsCustom: (custom: boolean) => void;
  isHalloweenTheme: boolean;
  showHalloweenBg: boolean;
  setShowHalloweenBg: (show: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  settingsTab: SettingsTab;
  setSettingsTab: (tab: SettingsTab) => void;
  openSettings: (tab?: SettingsTab) => void;
  isCustomColorOpen: boolean;
  setIsCustomColorOpen: (open: boolean) => void;
  activePreset: FoundationThemePreset;
  isDarkActive: boolean;
  resetTheme: () => void;
  avatarId: string;
  avatarSrc?: string;
  avatarInitials: string;
  setAvatar: (id: string) => void;
  isAvatarDialogOpen: boolean;
  setIsAvatarDialogOpen: (open: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  switchSound: SwitchSound;
  setSwitchSound: (sound: SwitchSound) => void;
  playSound: (sound?: SwitchSound, enabledOverride?: boolean) => void;
  isScanlinesEnabled: boolean;
  setIsScanlinesEnabled: (enabled: boolean) => void;
  statusMood: string;
  setStatusMood: (mood: string) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  closeAllGlobalDialogs: () => void;
  // Lab & reboot staging controls
  startupTab: TabId;
  setStartupTab: (tab: TabId) => void;
  textScale: number;
  setTextScale: (scale: number) => void;
  strokeWeight: 1 | 1.5;
  setStrokeWeight: (weight: 1 | 1.5) => void;
  interfaceFont: InterfaceFont;
  setInterfaceFont: (font: InterfaceFont) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
  currentSnapshot: CustomizationSnapshot;
  pendingReboot: CustomizationSnapshot | null;
  stageForReboot: (patch: Partial<CustomizationSnapshot>) => void;
  discardPendingReboot: () => void;
  triggerReboot: () => void;
  isVolatilePreview: boolean;
  previewTemporarily: (patch: Partial<CustomizationSnapshot>) => void;
  commitVolatilePreview: () => void;
  revertVolatilePreview: () => void;
  justAppliedReboot: boolean;
  dismissRebootNotice: () => void;
  bootMeta: BootMeta;
  applyFullSnapshot: (snap: CustomizationSnapshot, persist?: boolean) => void;
  resetAllCustomization: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const boot = resolveInitialBoot();

  const [config, setConfig] = useState<CustomizationSnapshot>(boot.initialConfig);
  const [isVolatilePreview, setIsVolatilePreview] = useState(false);
  const [pendingReboot, setPendingReboot] = useState<CustomizationSnapshot | null>(() => {
    const raw = safeReadJson<Partial<CustomizationSnapshot>>(PENDING_REBOOT_KEY);
    return raw ? sanitizeSnapshot(raw, boot.initialConfig) : null;
  });
  const [justAppliedReboot, setJustAppliedReboot] = useState(boot.justAppliedReboot);
  const [bootMeta] = useState<BootMeta>(boot.bootMeta);

  const [isSettingsOpen, setIsSettingsOpenState] = useState(false);
  const [settingsTab, setSettingsTabState] = useState<SettingsTab>("preferences");
  const [isCustomColorOpen, setIsCustomColorOpenState] = useState(false);
  const [isAvatarDialogOpen, setIsAvatarDialogOpenState] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpenState] = useState(false);
  const [activeTab, setActiveTabState] = useState<TabId>(boot.initialConfig.startupTab);

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Sound settings
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    const saved = safeReadJson<{ soundEnabled?: unknown }>(SOUND_STORAGE_KEY);
    if (saved && typeof saved.soundEnabled === "boolean") {
      return saved.soundEnabled;
    }
    return true;
  });

  const [switchSound, setSwitchSoundState] = useState<SwitchSound>(() => {
    const saved = safeReadJson<{ switchSound?: unknown }>(SOUND_STORAGE_KEY);
    if (saved && isValidSwitchSound(saved.switchSound)) {
      return saved.switchSound;
    }
    return "thock";
  });

  // Status mood
  const [statusMood, setStatusMoodState] = useState<string>(() => {
    const saved = safeGetItem(MOOD_STORAGE_KEY);
    return saved ? sanitizeMood(saved) : "vibe coding";
  });

  // Avatar
  const [avatarState, setAvatarState] = useState<{ id: string }>(() => {
    const saved = safeReadJson<{ id?: unknown }>(AVATAR_STORAGE_KEY);
    if (
      saved &&
      typeof saved.id === "string" &&
      avatarPresets.some((a) => a.id === saved.id)
    ) {
      return { id: saved.id };
    }
    return { id: "hiashley" };
  });

  const activeAvatarPreset =
    avatarPresets.find((a) => a.id === avatarState.id) || avatarPresets[0];

  const closeAllGlobalDialogs = useCallback(() => {
    setIsSettingsOpenState(false);
    setIsCustomColorOpenState(false);
    setIsAvatarDialogOpenState(false);
    setIsShortcutsOpenState(false);
  }, []);

  const setIsSettingsOpen = useCallback((open: boolean) => {
    if (open) {
      setIsCustomColorOpenState(false);
      setIsAvatarDialogOpenState(false);
      setIsShortcutsOpenState(false);
    }
    setIsSettingsOpenState(open);
  }, []);

  const setIsCustomColorOpen = useCallback((open: boolean) => {
    if (open) {
      setIsSettingsOpenState(false);
      setIsAvatarDialogOpenState(false);
      setIsShortcutsOpenState(false);
    }
    setIsCustomColorOpenState(open);
  }, []);

  const setIsAvatarDialogOpen = useCallback((open: boolean) => {
    if (open) {
      setIsSettingsOpenState(false);
      setIsCustomColorOpenState(false);
      setIsShortcutsOpenState(false);
    }
    setIsAvatarDialogOpenState(open);
  }, []);

  const setIsShortcutsOpen = useCallback((open: boolean) => {
    if (open) {
      setIsSettingsOpenState(false);
      setIsCustomColorOpenState(false);
      setIsAvatarDialogOpenState(false);
    }
    setIsShortcutsOpenState(open);
  }, []);

  const playSound = useCallback(
    (sound?: SwitchSound, enabledOverride?: boolean) => {
      const activeEnabled =
        enabledOverride !== undefined ? enabledOverride : soundEnabled;
      playTactileClick(sound || switchSound, activeEnabled);
    },
    [switchSound, soundEnabled]
  );

  const setSettingsTab = useCallback(
    (tab: SettingsTab) => {
      setSettingsTabState(tab);
      playSound("thock");
    },
    [playSound]
  );

  const openSettings = useCallback((tab: SettingsTab = "preferences") => {
    setSettingsTabState(tab);
    setIsCustomColorOpenState(false);
    setIsAvatarDialogOpenState(false);
    setIsShortcutsOpenState(false);
    setIsSettingsOpenState(true);
  }, []);

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      setSoundEnabledState(enabled);
      safeSetItem(
        SOUND_STORAGE_KEY,
        JSON.stringify({ soundEnabled: enabled, switchSound })
      );
    },
    [switchSound]
  );

  const setSwitchSound = useCallback(
    (sound: SwitchSound) => {
      setSwitchSoundState(sound);
      playTactileClick(sound, true);
      safeSetItem(
        SOUND_STORAGE_KEY,
        JSON.stringify({ soundEnabled, switchSound: sound })
      );
    },
    [soundEnabled]
  );

  const setStatusMood = useCallback((mood: string) => {
    const clean = sanitizeMood(mood);
    setStatusMoodState(clean);
    safeSetItem(MOOD_STORAGE_KEY, clean);
  }, []);

  const setActiveTab = useCallback(
    (tab: TabId) => {
      if (!isValidTab(tab)) return;
      setActiveTabState(tab);
      playSound("thock");
    },
    [playSound]
  );

  const setAvatar = useCallback(
    (id: string) => {
      if (!avatarPresets.some((a) => a.id === id)) return;
      setAvatarState({ id });
      playSound("pop");
      safeSetItem(AVATAR_STORAGE_KEY, JSON.stringify({ id }));
    },
    [playSound]
  );

  const updateConfig = useCallback(
    (
      updater:
        | Partial<CustomizationSnapshot>
        | ((prev: CustomizationSnapshot) => CustomizationSnapshot),
      persist = true
    ) => {
      setConfig((prev) => {
        const next =
          typeof updater === "function"
            ? sanitizeSnapshot(updater(prev), prev)
            : sanitizeSnapshot(updater, prev);
        if (persist) {
          writePersistedSnapshot(next);
          setIsVolatilePreview(false);
        }
        return next;
      });
    },
    []
  );

  // Persist config whenever non-volatile
  useEffect(() => {
    if (!isVolatilePreview) {
      writePersistedSnapshot(config);
    }
  }, [config, isVolatilePreview]);

  // Listen to OS dark/light preference changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    setSystemPrefersDark(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    }
    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  // Sync changes across open browser tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEY ||
        e.key === LAB_STORAGE_KEY ||
        e.key === SCANLINES_STORAGE_KEY
      ) {
        if (!isVolatilePreview) {
          setConfig(readPersistedSnapshot());
        }
      } else if (e.key === PENDING_REBOOT_KEY) {
        const pending = safeReadJson<Partial<CustomizationSnapshot>>(PENDING_REBOOT_KEY);
        setPendingReboot(pending ? sanitizeSnapshot(pending, config) : null);
      } else if (e.key === SOUND_STORAGE_KEY) {
        const saved = safeReadJson<{ soundEnabled?: unknown; switchSound?: unknown }>(
          SOUND_STORAGE_KEY
        );
        if (saved) {
          if (typeof saved.soundEnabled === "boolean") setSoundEnabledState(saved.soundEnabled);
          if (isValidSwitchSound(saved.switchSound)) setSwitchSoundState(saved.switchSound);
        }
      } else if (e.key === MOOD_STORAGE_KEY && e.newValue) {
        setStatusMoodState(sanitizeMood(e.newValue));
      } else if (e.key === AVATAR_STORAGE_KEY) {
        const saved = safeReadJson<{ id?: unknown }>(AVATAR_STORAGE_KEY);
        if (
          saved &&
          typeof saved.id === "string" &&
          avatarPresets.some((a) => a.id === saved.id)
        ) {
          setAvatarState({ id: saved.id });
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [config, isVolatilePreview]);

  const isDarkActive =
    config.mode === "dark" || (config.mode === "auto" && systemPrefersDark);

  const activePreset =
    themePresets.find((p) => p.id === config.presetId) || themePresets[0];

  const isHalloweenTheme = canUseHalloweenBg(config);
  const effectiveHalloweenBg = isHalloweenTheme && config.showHalloweenBg;

  // Apply all Foundation CSS tokens synchronously before paint
  useLayoutEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    const setCssVar = (name: string, val: string) => {
      root.style.setProperty(name, val, "important");
      body.style.setProperty(name, val, "important");
    };

    root.style.colorScheme = isDarkActive ? "dark" : "light";
    body.style.colorScheme = isDarkActive ? "dark" : "light";

    root.classList.remove("light-theme", "dark-theme");
    body.classList.remove("light-theme", "dark-theme");
    const themeClass = isDarkActive ? "dark-theme" : "light-theme";
    root.classList.add(themeClass);
    body.classList.add(themeClass);

    root.classList.toggle("halloween-bg-active", effectiveHalloweenBg);
    root.classList.toggle("reduce-motion", config.reduceMotion);

    // Lab typography & stroke weight tokens
    const fontStackMap: Record<InterfaceFont, string> = {
      sans: `'Builder Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
      extended: `'Builder Extended', 'Builder Sans', sans-serif`,
      mono: `'Builder Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`,
    };
    const baseFont = fontStackMap[config.interfaceFont];
    setCssVar("--app-base-font", baseFont);
    setCssVar("--config-text-font", baseFont);
    setCssVar("--config-text-scale", String(config.textScale));
    setCssVar("--config-ui-stroke-base", String(config.strokeWeight));

    let activeSurface0 = "";

    if (config.isCustom) {
      const palette = generateProceduralPalette(config.customColor, isDarkActive);
      activeSurface0 = palette.surface0;

      setCssVar("--color-surface-0", palette.surface0);
      setCssVar("--color-surface-100", palette.surface100);
      setCssVar("--color-surface-200", palette.surface200);
      setCssVar("--color-surface-300", palette.surface300);

      setCssVar("--color-shift-100", palette.shift100);
      setCssVar("--color-shift-200", palette.shift200);
      setCssVar("--color-shift-300", palette.shift300);
      setCssVar("--color-shift-400", palette.shift400);

      setCssVar("--color-stroke-default", palette.strokeDefault);
      setCssVar("--color-stroke-emphasis", palette.strokeEmphasis);
      setCssVar("--color-stroke-muted", palette.strokeMuted);

      setCssVar("--color-content-emphasis", palette.contentEmphasis);
      setCssVar("--color-content-default", palette.contentDefault);
      setCssVar("--color-content-muted", palette.contentMuted);
      setCssVar("--color-content-link", palette.contentLink);

      setCssVar("--color-system-emphasis", palette.accent);
      setCssVar("--color-system-contrast", palette.systemContrast);
      setCssVar("--color-action-emphasis-background", palette.accent);
      setCssVar("--color-action-emphasis-foreground", palette.accentForeground);
      setCssVar("--color-action-soft-emphasis-background", palette.softEmphasisBg);
      setCssVar("--color-action-soft-emphasis-foreground", palette.softEmphasisFg);
      setCssVar("--color-action-standard-background", palette.shift300);
      setCssVar("--color-action-standard-foreground", palette.contentEmphasis);
      setCssVar("--color-action-utility-foreground", palette.contentEmphasis);
      setCssVar("--color-action-link-foreground", palette.contentEmphasis);
      setCssVar("--color-state-hover", palette.shift200);
      setCssVar("--color-state-press", palette.shift300);
      setCssVar("--color-over-media-0", `color-mix(in srgb, ${palette.surface0} 92%, transparent)`);
      setCssVar("--color-over-media-100", `color-mix(in srgb, ${palette.surface100} 92%, transparent)`);
      setCssVar("--color-over-media-200", `color-mix(in srgb, ${palette.surface200} 92%, transparent)`);
      setCssVar("--color-over-media-300", `color-mix(in srgb, ${palette.surface300} 92%, transparent)`);

      setCssVar("--inverse-surface-0", palette.inverseSurface0);
      setCssVar("--inverse-content-emphasis", palette.inverseContentEmphasis);
      setCssVar("--inverse-content-default", palette.inverseContentDefault);
      setCssVar("--fui-future-alpha-color-system-progress", palette.accent);

      setCssVar("--accent-color", palette.accent);
      setCssVar("--accent-text-color", palette.accentText);
    } else {
      const tokens = isDarkActive ? activePreset.dark : activePreset.light;
      const inverseTokens = isDarkActive ? activePreset.light : activePreset.dark;
      activeSurface0 = tokens.surface0;

      const accentFg = getAccessibleForeground(tokens.accent, "#121215", "#f7f7f8");
      const softRgb = hexToRgb(tokens.accent);
      const softBg = rgbToRgba(softRgb, isDarkActive ? 0.28 : 0.18);
      const softFg = tokens.contentEmphasis;

      setCssVar("--color-surface-0", tokens.surface0);
      setCssVar("--color-surface-100", tokens.surface100);
      setCssVar("--color-surface-200", tokens.surface200);
      setCssVar("--color-surface-300", tokens.surface300);

      setCssVar("--color-shift-100", tokens.shift100);
      setCssVar("--color-shift-200", tokens.shift200);
      setCssVar("--color-shift-300", tokens.shift300);
      setCssVar("--color-shift-400", tokens.shift400);

      setCssVar("--color-stroke-default", tokens.shift300);
      setCssVar("--color-stroke-emphasis", tokens.shift400);
      setCssVar("--color-stroke-muted", tokens.shift200);

      setCssVar("--color-content-emphasis", tokens.contentEmphasis);
      setCssVar("--color-content-default", tokens.contentDefault);
      setCssVar("--color-content-muted", tokens.contentMuted);
      setCssVar("--color-content-link", tokens.contentLink);

      setCssVar("--color-system-emphasis", tokens.accent);
      setCssVar("--color-system-contrast", tokens.systemContrast);
      setCssVar("--color-action-emphasis-background", tokens.accent);
      setCssVar("--color-action-emphasis-foreground", accentFg);
      setCssVar("--color-action-soft-emphasis-background", softBg);
      setCssVar("--color-action-soft-emphasis-foreground", softFg);
      setCssVar("--color-action-standard-background", tokens.shift300);
      setCssVar("--color-action-standard-foreground", tokens.contentEmphasis);
      setCssVar("--color-action-utility-foreground", tokens.contentEmphasis);
      setCssVar("--color-action-link-foreground", tokens.contentEmphasis);
      setCssVar("--color-state-hover", tokens.shift200);
      setCssVar("--color-state-press", tokens.shift300);
      setCssVar("--color-over-media-0", `color-mix(in srgb, ${tokens.surface0} 92%, transparent)`);
      setCssVar("--color-over-media-100", `color-mix(in srgb, ${tokens.surface100} 92%, transparent)`);
      setCssVar("--color-over-media-200", `color-mix(in srgb, ${tokens.surface200} 92%, transparent)`);
      setCssVar("--color-over-media-300", `color-mix(in srgb, ${tokens.surface300} 92%, transparent)`);

      setCssVar("--inverse-surface-0", inverseTokens.surface0);
      setCssVar("--inverse-content-emphasis", inverseTokens.contentEmphasis);
      setCssVar("--inverse-content-default", inverseTokens.contentDefault);
      setCssVar("--fui-future-alpha-color-system-progress", tokens.accent);

      setCssVar("--accent-color", tokens.accent);
      setCssVar("--accent-text-color", tokens.accentText);
    }

    if (typeof document !== "undefined") {
      let metaTheme = document.querySelector('meta[name="theme-color"]');
      if (!metaTheme) {
        metaTheme = document.createElement("meta");
        metaTheme.setAttribute("name", "theme-color");
        document.head.appendChild(metaTheme);
      }
      if (activeSurface0) {
        metaTheme.setAttribute("content", activeSurface0);
      }
    }
  }, [config, activePreset, isDarkActive, effectiveHalloweenBg]);

  const setMode = useCallback(
    (m: ThemeMode) => {
      if (!isValidMode(m)) return;
      updateConfig({ mode: m });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setPresetId = useCallback(
    (id: string) => {
      const cleanId = sanitizePresetId(id);
      updateConfig({ presetId: cleanId, isCustom: false });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setCustomColor = useCallback(
    (hex: string) => {
      const norm = normalizeHex(hex);
      if (!norm) return;
      updateConfig({ customColor: norm, isCustom: true });
    },
    [updateConfig]
  );

  const setIsCustom = useCallback(
    (c: boolean) => {
      updateConfig({ isCustom: c });
    },
    [updateConfig]
  );

  const setShowHalloweenBg = useCallback(
    (show: boolean) => {
      if (show && !canUseHalloweenBg(config)) {
        return;
      }
      updateConfig({ showHalloweenBg: show });
      playSound("pop");
    },
    [config, updateConfig, playSound]
  );

  const setIsScanlinesEnabled = useCallback(
    (enabled: boolean) => {
      updateConfig({ isScanlinesEnabled: enabled });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setStartupTab = useCallback(
    (tab: TabId) => {
      if (!isValidTab(tab)) return;
      updateConfig({ startupTab: tab });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setTextScale = useCallback(
    (scale: number) => {
      updateConfig({ textScale: sanitizeTextScale(scale) });
    },
    [updateConfig]
  );

  const setStrokeWeight = useCallback(
    (weight: 1 | 1.5) => {
      updateConfig({ strokeWeight: sanitizeStrokeWeight(weight) });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setInterfaceFont = useCallback(
    (font: InterfaceFont) => {
      if (!isValidInterfaceFont(font)) return;
      updateConfig({ interfaceFont: font });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const setReduceMotion = useCallback(
    (reduce: boolean) => {
      updateConfig({ reduceMotion: reduce });
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const resetTheme = useCallback(() => {
    updateConfig({
      mode: "auto",
      presetId: DEFAULT_PRESET_ID,
      isCustom: false,
      customColor: DEFAULT_CUSTOM_COLOR,
      showHalloweenBg: false,
    });
    playSound("pop");
  }, [updateConfig, playSound]);

  const stageForReboot = useCallback(
    (patch: Partial<CustomizationSnapshot>) => {
      setPendingReboot((prev) => {
        const base = prev || config;
        const next = sanitizeSnapshot(patch, base);
        safeSetItem(PENDING_REBOOT_KEY, JSON.stringify(next));
        return next;
      });
      playSound("clicky");
    },
    [config, playSound]
  );

  const discardPendingReboot = useCallback(() => {
    safeRemoveItem(PENDING_REBOOT_KEY);
    setPendingReboot(null);
    playSound("pop");
  }, [playSound]);

  const triggerReboot = useCallback(() => {
    playSound("thock");
    window.location.reload();
  }, [playSound]);

  const previewTemporarily = useCallback(
    (patch: Partial<CustomizationSnapshot>) => {
      setIsVolatilePreview(true);
      updateConfig(patch, false);
      playSound("pop");
    },
    [updateConfig, playSound]
  );

  const commitVolatilePreview = useCallback(() => {
    writePersistedSnapshot(config);
    setIsVolatilePreview(false);
    playSound("clicky");
  }, [config, playSound]);

  const revertVolatilePreview = useCallback(() => {
    const saved = readPersistedSnapshot();
    setConfig(saved);
    setIsVolatilePreview(false);
    playSound("pop");
  }, [playSound]);

  const dismissRebootNotice = useCallback(() => {
    setJustAppliedReboot(false);
  }, []);

  const applyFullSnapshot = useCallback(
    (snap: CustomizationSnapshot, persist = true) => {
      const clean = sanitizeSnapshot(snap, DEFAULT_SNAPSHOT);
      updateConfig(clean, persist);
      if (!persist) setIsVolatilePreview(true);
    },
    [updateConfig]
  );

  const resetAllCustomization = useCallback(() => {
    safeRemoveItem(PENDING_REBOOT_KEY);
    setPendingReboot(null);
    setJustAppliedReboot(false);
    setIsVolatilePreview(false);
    updateConfig(DEFAULT_SNAPSHOT, true);
    setActiveTabState(DEFAULT_SNAPSHOT.startupTab);
    playSound("pop");
  }, [updateConfig, playSound]);

  return (
    <ThemeContext.Provider
      value={{
        mode: config.mode,
        setMode,
        presetId: config.presetId,
        setPresetId,
        customColor: config.customColor,
        setCustomColor,
        isCustom: config.isCustom,
        setIsCustom,
        isHalloweenTheme,
        showHalloweenBg: effectiveHalloweenBg,
        setShowHalloweenBg,
        isSettingsOpen,
        setIsSettingsOpen,
        settingsTab,
        setSettingsTab,
        openSettings,
        isCustomColorOpen,
        setIsCustomColorOpen,
        activePreset,
        isDarkActive,
        resetTheme,
        avatarId: activeAvatarPreset.id,
        avatarSrc: activeAvatarPreset.src,
        avatarInitials: activeAvatarPreset.initials || "AS",
        setAvatar,
        isAvatarDialogOpen,
        setIsAvatarDialogOpen,
        soundEnabled,
        setSoundEnabled,
        switchSound,
        setSwitchSound,
        playSound,
        isScanlinesEnabled: config.isScanlinesEnabled,
        setIsScanlinesEnabled,
        statusMood,
        setStatusMood,
        isShortcutsOpen,
        setIsShortcutsOpen,
        activeTab,
        setActiveTab,
        closeAllGlobalDialogs,
        startupTab: config.startupTab,
        setStartupTab,
        textScale: config.textScale,
        setTextScale,
        strokeWeight: config.strokeWeight,
        setStrokeWeight,
        interfaceFont: config.interfaceFont,
        setInterfaceFont,
        reduceMotion: config.reduceMotion,
        setReduceMotion,
        currentSnapshot: config,
        pendingReboot,
        stageForReboot,
        discardPendingReboot,
        triggerReboot,
        isVolatilePreview,
        previewTemporarily,
        commitVolatilePreview,
        revertVolatilePreview,
        justAppliedReboot,
        dismissRebootNotice,
        bootMeta,
        applyFullSnapshot,
        resetAllCustomization,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
