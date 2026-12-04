import type { HardwareSpec } from "../types";

export const environmentSpecs: HardwareSpec[] = [
  {
    title: "os & toolchain",
    subtitle: "nixos · linux kernel · declarative flake",
    badge: "nixos",
    icon: "icon-regular-hammer-code",
    details: [
      { label: "distribution", value: "nixos (x86_64)" },
      { label: "system config", value: "declarative nix flake" },
      { label: "filesystem", value: "btrfs + ephemeral root" },
      { label: "boot", value: "uefi + secure boot" },
    ],
  },
  {
    title: "compositor & audio",
    subtitle: "hyprland (wayland) · pipewire",
    badge: "wayland",
    icon: "icon-regular-computer-monitor",
    details: [
      { label: "window manager", value: "hyprland (wlroots)" },
      { label: "x11 compat", value: "xwayland bridge" },
      { label: "audio server", value: "pipewire + wireplumber" },
      { label: "displays", value: "internal 16:10 + external 1080p" },
    ],
  },
  {
    title: "userland shell",
    subtitle: "quickshell (qml) · zsh",
    badge: "shell",
    icon: "icon-regular-teletype",
    details: [
      { label: "desktop shell", value: "quickshell qml layer-shell" },
      { label: "shell", value: "zsh" },
      { label: "theming", value: "matugen + declarative config" },
      { label: "editor", value: "neovim (lua)" },
    ],
  },
];

export const siliconSpecs: HardwareSpec[] = [
  {
    title: "intel core i7 (alder lake)",
    subtitle: "12-core hybrid architecture · 4.70 ghz peak",
    badge: "alder lake",
    icon: "icon-regular-speedometer",
    details: [
      { label: "topology", value: "12 cores (4p + 8e, 16 threads)" },
      { label: "clock range", value: "400 mhz floor / 4700 mhz boost" },
      { label: "cache", value: "18 mb smart cache" },
      { label: "thermal control", value: "custom fan curve daemon" },
    ],
  },
  {
    title: "hybrid dual graphics",
    subtitle: "intel iris xe (i915) + nvidia mx550 (nouveau)",
    badge: "switcheroo",
    icon: "icon-regular-cube-vertexes",
    details: [
      { label: "integrated gpu", value: "intel iris xe (i915)" },
      { label: "discrete gpu", value: "nvidia geforce mx550 (nouveau)" },
      { label: "graphics stack", value: "opengl · mesa" },
      { label: "output layout", value: "dual-display extended" },
    ],
  },
  {
    title: "storage, power & thermals",
    subtitle: "nvme ssd · 16 gb ram + zram · 80% battery cap",
    badge: "sensors",
    icon: "icon-regular-lightning-bolt",
    details: [
      { label: "storage", value: "nvme ssd (btrfs)" },
      { label: "memory", value: "16 gb ram + zram swap" },
      { label: "battery", value: "simulated charge · 80% threshold" },
      { label: "cooling", value: "active thinkpad fan curve" },
    ],
    meters: [
      { label: "ram active", value: 38, minLabel: "6.0 gb", maxLabel: "16 gb" },
      { label: "battery charge", value: 45, minLabel: "45%", maxLabel: "80% cap" },
      { label: "battery health", value: 85, minLabel: "good", maxLabel: "100%" },
    ],
  },
];
