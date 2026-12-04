import React, { useMemo } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionItemContent,
  AccordionItemTrigger,
  Badge,
  Button,
  Card,
  Icon,
  List,
  ListItem,
  ProgressBar,
  StatusBadge,
} from "@rbx/foundation-ui";
import { environmentSpecs, siliconSpecs } from "../data/telemetry";
import type { HardwareSpec } from "../types";
import { useTheme } from "../context/ThemeContext";
import {
  BATTERY_THRESHOLD,
  TOTAL_RAM_GB,
  TOTAL_ZRAM_GB,
  useTelemetry,
} from "../context/TelemetryContext";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";

function TelemetrySection({
  heading,
  subheading,
  specs,
  badgeVariant,
}: {
  heading: string;
  subheading: string;
  specs: HardwareSpec[];
  badgeVariant: "Standard" | "Emphasis";
}) {
  const { copiedId, failedId, copy } = useCopyToClipboard();
  const { playSound } = useTheme();

  const handleCopy = (text: string, id: string) => {
    playSound("pop");
    void copy(text, id);
  };

  return (
    <div>
      <div className="margin-bottom-medium">
        <h2 className="text-heading-small font-extended content-emphasis lowercase">
          {heading}
        </h2>
        <p className="text-body-medium content-muted lowercase">{subheading}</p>
      </div>

      <div className="flex flex-col gap-medium">
        {specs.map((spec) => (
          <Card
            key={spec.title}
            variant="Standard"
            density="Default"
            className="bg-surface-100 hover:stroke-emphasis transition-colors duration-200 ease-standard-out"
          >
            <div className="flex flex-col gap-small">
              <div className="flex items-start justify-between gap-small">
                <div className="flex items-center gap-small min-width-0">
                  <div className="padding-small radius-small bg-surface-200 shrink-0">
                    <Icon name={spec.icon} size="Medium" className="content-emphasis" />
                  </div>
                  <div className="flex flex-col min-width-0">
                    <div className="flex items-center gap-xsmall flex-wrap">
                      <span className="text-title-small font-mono content-emphasis font-bold text-truncate-end">
                        {spec.title}
                      </span>
                      {spec.badge && (
                        <Badge
                          label={spec.badge}
                          size="XSmall"
                          variant={badgeVariant}
                          className="font-mono"
                        />
                      )}
                    </div>
                    <span className="text-caption-large font-mono content-muted text-truncate-end margin-top-xxsmall">
                      {spec.subtitle}
                    </span>
                  </div>
                </div>

                <Button
                  variant="Standard"
                  size="Small"
                  icon={
                    copiedId === spec.title
                      ? "icon-regular-check"
                      : "icon-regular-two-stacked-squares"
                  }
                  onClick={() => handleCopy(spec.subtitle, spec.title)}
                  className="shrink-0 lowercase"
                >
                  {copiedId === spec.title
                    ? "copied"
                    : failedId === spec.title
                    ? "failed"
                    : "copy"}
                </Button>
              </div>

              {spec.meters && spec.meters.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-medium padding-top-small stroke-t">
                  {spec.meters.map((meter) => (
                    <div key={meter.label} className="flex flex-col gap-xsmall">
                      <div className="flex items-center justify-between font-mono text-caption-small">
                        <span className="content-muted">{meter.label}</span>
                        <span className="content-emphasis">
                          {meter.minLabel} / {meter.maxLabel}
                        </span>
                      </div>
                      <ProgressBar
                        variant="Determinate"
                        value={meter.value}
                        ariaLabel={`${meter.label}: ${meter.value}%`}
                      />
                    </div>
                  ))}
                </div>
              )}

              {spec.details && spec.details.length > 0 && (
                <Accordion size="Small" hasDivider={false} isContained={false}>
                  <AccordionItem defaultOpen={true}>
                    <AccordionItemTrigger className="font-mono text-label-small content-muted lowercase">
                      hardware & runtime breakdown
                    </AccordionItemTrigger>
                    <AccordionItemContent>
                      <List className="bg-surface-0 stroke-standard stroke-default radius-medium clip">
                        {spec.details.map((detail, idx) => (
                          <ListItem
                            key={detail.label}
                            isContained={true}
                            size="XSmall"
                            isTitleBold={false}
                            divider={idx < spec.details!.length - 1 ? "Inset" : "None"}
                            title={detail.label}
                            trailing={
                              <span className="font-mono text-caption-large content-emphasis text-right">
                                {detail.value}
                              </span>
                            }
                          />
                        ))}
                      </List>
                    </AccordionItemContent>
                  </AccordionItem>
                </Accordion>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function TelemetryView() {
  const { playSound } = useTheme();
  const {
    batteryLevel,
    isPluggedIn,
    isThresholdReached,
    powerStatusLabel,
    cpuTemp,
    fanRpm,
    cpuFreqMhz,
    ramUsedGb,
    ramUsedPct,
    zramUsedGb,
    togglePluggedIn,
    rerollTelemetry,
  } = useTelemetry();

  const liveSiliconSpecs = useMemo<HardwareSpec[]>(() => {
    return siliconSpecs.map((spec) => {
      if (spec.title === "intel core i7 (alder lake)") {
        return {
          ...spec,
          subtitle: `12-core hybrid · ${cpuFreqMhz} mhz live · 4.70 ghz peak`,
          details: (spec.details || []).map((row) =>
            row.label === "clock range"
              ? { label: "live clock", value: `${cpuFreqMhz} mhz (400 / 4700 bounds)` }
              : row
          ),
        };
      }

      if (spec.title === "storage, power & thermals") {
        return {
          ...spec,
          subtitle: `nvme ssd · ${ramUsedGb.toFixed(1)} / ${TOTAL_RAM_GB} gb ram · ${batteryLevel}% (${powerStatusLabel}) · ${cpuTemp.toFixed(1)}°c`,
          details: [
            { label: "storage", value: "nvme ssd (btrfs)" },
            {
              label: "memory",
              value: `${ramUsedGb.toFixed(1)} / ${TOTAL_RAM_GB} gb ram · ${zramUsedGb.toFixed(1)} / ${TOTAL_ZRAM_GB} gb zram`,
            },
            {
              label: "battery",
              value: `${batteryLevel}% · ${powerStatusLabel} · ${BATTERY_THRESHOLD}% cap`,
            },
            {
              label: "cooling",
              value: `cpu ${cpuTemp.toFixed(1)}°c · fan ${fanRpm} rpm`,
            },
          ],
          meters: [
            {
              label: "ram active",
              value: ramUsedPct,
              minLabel: `${ramUsedGb.toFixed(1)} gb`,
              maxLabel: `${TOTAL_RAM_GB} gb`,
            },
            {
              label: "battery charge",
              value: batteryLevel,
              minLabel: `${batteryLevel}%`,
              maxLabel: `${BATTERY_THRESHOLD}% cap`,
            },
            {
              label: "thermal fan",
              value: Math.min(100, Math.round(((fanRpm - 1800) / 2400) * 100)),
              minLabel: `${fanRpm} rpm`,
              maxLabel: `${cpuTemp.toFixed(1)}°c`,
            },
          ],
        };
      }

      return spec;
    });
  }, [
    batteryLevel,
    powerStatusLabel,
    cpuTemp,
    fanRpm,
    cpuFreqMhz,
    ramUsedGb,
    ramUsedPct,
    zramUsedGb,
  ]);

  return (
    <div className="flex flex-col gap-large">
      <Card variant="Standard" density="Compact" className="bg-surface-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small lowercase">
          <div className="flex flex-wrap items-center gap-small font-mono text-caption-large">
            <StatusBadge
              label={powerStatusLabel}
              variant={!isPluggedIn ? "Warning" : isThresholdReached ? "Emphasis" : "Success"}
              size="Small"
              shape="Box"
              className="font-mono"
            />
            <span className="content-muted">
              {batteryLevel}% · {cpuTemp.toFixed(1)}°c · {fanRpm} rpm · {cpuFreqMhz} mhz
            </span>
          </div>

          <div className="flex items-center gap-xsmall shrink-0">
            <Button
              variant={isPluggedIn ? "Standard" : "Emphasis"}
              size="Small"
              icon="icon-regular-lightning-bolt"
              onClick={() => {
                playSound("clicky");
                togglePluggedIn();
              }}
              className="lowercase"
            >
              {isPluggedIn ? "disconnect ac" : "plug in ac"}
            </Button>
            <Button
              variant="Standard"
              size="Small"
              icon="icon-regular-arrow-rotate-right"
              onClick={() => {
                playSound("pop");
                rerollTelemetry();
              }}
              className="lowercase"
            >
              randomize
            </Button>
          </div>
        </div>
      </Card>

      <TelemetrySection
        heading="desktop environment"
        subheading="nixos flake, hyprland wayland compositor, and quickshell"
        specs={environmentSpecs}
        badgeVariant="Standard"
      />
      <TelemetrySection
        heading="processor & silicon"
        subheading="live simulated alder lake sensors, hybrid gpus, and 80% battery threshold"
        specs={liveSiliconSpecs}
        badgeVariant="Emphasis"
      />
    </div>
  );
}
