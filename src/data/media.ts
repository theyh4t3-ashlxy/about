import type { MediaCaptureItem } from "../types";

export const mediaData: MediaCaptureItem[] = [
  {
    id: "desktop-current",
    title: "wayland desktop session",
    subtitle: "hyprland 0.57.1 with quickshell status bar on external 1080p canvas",
    type: "image",
    src: "./media/desktop.png",
    tag: "screenshot",
    resolution: "1920x1080 · 60hz (external)",
    description: "active desktop session output to external 1080p display paired with thinkpad t16 gen 1 internal wuxga panel.",
    timestamp: "2026-11-07 16:06",
  },
  {
    id: "about-dashboard",
    title: "about dashboard",
    subtitle: "personal site built with @rbx/foundation-ui and foundation-tailwind",
    type: "image",
    src: "./media/about-page.png",
    tag: "screenshot",
    resolution: "897x1024 · png",
    description: "live capture of the about dashboard showing profile hero, foundation tabs, and telemetry cards.",
    timestamp: "2026-11-27 21:20",
  },
  {
    id: "anime-wallpaper",
    title: "brain_shell anime artwork",
    subtitle: "white-haired girl in oversized knit sweater in sunlight",
    type: "image",
    src: "./media/anime.png",
    tag: "wallpaper",
    resolution: "1672x941 · png",
    description: "original desktop artwork from brain_shell. white-haired girl with amber eyes in an oversized sweater under sunlight.",
    timestamp: "2026-11-07 14:22",
  },
];
