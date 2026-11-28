import type { HardwareSpec } from "../types";

export const environmentSpecs: HardwareSpec[] = [
  {
    title: "os & toolchain",
    subtitle: "nixos 26.11 (zokor) · linux 7.3.5 · lanzaboote",
    badge: "nixos",
    icon: "icon-regular-hammer-code",
    details: [
      { label: "distribution", value: "nixos 26.11 (zokor) x86_64" },
      { label: "kernel", value: "linux 7.3.5 (declarative flake)" },
      { label: "root fs", value: "volatile 7.6g tmpfs + btrfs @persist" },
      { label: "boot", value: "lanzaboote secure boot + i915 fastboot" },
    ],
  },
  {
    title: "compositor & audio",
    subtitle: "hyprland 0.57.2 (wayland) · pipewire 1.6.9",
    badge: "wayland",
    icon: "icon-regular-computer-monitor",
    details: [
      { label: "window manager", value: "hyprland v0.57.2 (wlroots)" },
      { label: "xwayland bridge", value: "xwayland v24.1.14" },
      { label: "audio server", value: "pipewire v1.6.9 + wireplumber" },
      { label: "displays", value: "wuxga internal (1920x1200 60hz) + 1080p external" },
    ],
  },
  {
    title: "userland shell",
    subtitle: "quickshell (qml) · zsh 5.9.2",
    badge: "shell",
    icon: "icon-regular-teletype",
    details: [
      { label: "desktop shell", value: "quickshell qml layer-shell" },
      { label: "shell", value: "zsh 5.9.2" },
      { label: "control cli", value: "delirium cli.py + flat .conf state" },
      { label: "editor", value: "neovim (custom lua config)" },
    ],
  },
];

export const siliconSpecs: HardwareSpec[] = [
  {
    title: "12th gen intel core i7-1260p",
    subtitle: "12-core (4p + 8e, 16 threads) · 4.70 ghz peak",
    badge: "alder lake",
    icon: "icon-regular-speedometer",
    details: [
      { label: "architecture", value: "alder lake rev 3 (21bws23200)" },
      { label: "cache hierarchy", value: "l1: 1.1 mib · l2: 9 mib · l3: 18 mib" },
      { label: "clock bounds", value: "400 mhz floor / 4700 mhz boost" },
      { label: "thermal daemon", value: "pkgs/fan-control (/proc/acpi/ibm/fan)" },
    ],
  },
  {
    title: "hybrid dual graphics",
    subtitle: "intel iris xe (i915) + nvidia geforce mx550 (nouveau)",
    badge: "switcheroo",
    icon: "icon-regular-cube-vertexes",
    details: [
      { label: "integrated gpu", value: "intel alder lake-p gt2 (driver: i915)" },
      { label: "discrete gpu", value: "nvidia tu117m [geforce mx550] (driver: nouveau)" },
      { label: "acceleration", value: "opengl 4.6 · mesa 26.2" },
      { label: "multi-monitor", value: "edp-1 internal + hdmi-a-1 external" },
    ],
  },
  {
    title: "storage, power & thermals",
    subtitle: "samsung nvme 476.9g · 15 gib ram + 7.6g zram · 35% battery",
    badge: "sensors",
    icon: "icon-regular-lightning-bolt",
    details: [
      { label: "storage", value: "samsung mzvl4512hblu 476.9 gib nvme (btrfs)" },
      { label: "memory & swap", value: "5.6 / 15 gib ram · 7.6 gib zram · 24 gib swap" },
      { label: "battery", value: "35% (43.65 / 52.5 wh) · 83.1% design health" },
      { label: "cooling", value: "cpu 52.0°c · fan at 1928 rpm" },
    ],
    meters: [
      { label: "ram active", value: 37, minLabel: "5.6 gib", maxLabel: "15 gib" },
      { label: "battery charge", value: 35, minLabel: "35%", maxLabel: "100%" },
      { label: "battery health", value: 83, minLabel: "43.65 wh", maxLabel: "52.5 wh" },
    ],
  },
];
