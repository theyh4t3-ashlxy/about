import type { AnomalyItem } from "../types";

export const anomaliesData: AnomalyItem[] = [
  {
    id: "hybrid-suspend",
    title: "discrete gpu power draw on suspend",
    description: "nouveau kernel driver occasionally keeps geforce mx550 awake during s3 suspend.",
    status: "open",
    tag: "nouveau",
    affectedComponent: "nvidia / udev",
    postmortem:
      "runtime power management intermittently fails to transition the discrete gpu into d3cold state during system sleep, causing elevated battery drain. tracking udev rule fix.",
  },
  {
    id: "dxtra-dim-roccat",
    title: "samsung s24 ultra kernel ships 'dxtra_dim' and 2011 roccat mice",
    description:
      "/sys/class/mdnie/mdnie/extra_dim prints 'Current dxtra_dim : 0' right beside nine sysfs dirs for 2011 roccat gaming mice.",
    status: "open",
    tag: "kernel",
    affectedComponent: "mdnie / sysfs",
    postmortem:
      "samsung's display driver has a literal typo in extra_dim and left legacy 2011 roccat pc gaming mouse kernel modules compiled into a 2024 snapdragon phone kernel.",
  },
  {
    id: "thermal-zone56-sleep",
    title: "thermal_zone56 caches for 3,600 seconds in sleep",
    description:
      "samsung's sec_battery polling_time table drops refresh to once an hour when the screen is off.",
    status: "open",
    tag: "sec_battery",
    affectedComponent: "thermal_zone56",
    postmortem:
      "device tree battery,polling_time decodes to [10, 30, 30, 30, 3600] seconds. standard android thermal reads lie by up to 2°c during fast ambient warmups.",
  },
  {
    id: "batt-temp-adc-stale",
    title: "batt_temp_adc returns a frozen struct unless raw is read first",
    description:
      "reading batt_temp_adc alone returns a cached kernel integer without touching the spmi vadc hardware.",
    status: "open",
    tag: "vadc",
    affectedComponent: "pmk8550:vadc@9000",
    postmortem:
      "you have to read batt_temp_raw first to force sec_bat_get_temperature_by_adc() to take a fresh 3-sample hardware reading and update batt_temp_adc in place.",
  },
  {
    id: "cisd-fridge-snitch",
    title: "cisd_data_json permanently logs cold temps in nvram",
    description:
      "samsung's fuel-gauge driver records all-time min battery temperature into non-volatile storage.",
    status: "open",
    tag: "nvram",
    affectedComponent: "cisd_data_json",
    postmortem:
      "chilling the phone too aggressively writes BATT_THM_MIN permanently into /sys/class/power_supply/battery/cisd_data_json across reboots and factory resets.",
  },
];
