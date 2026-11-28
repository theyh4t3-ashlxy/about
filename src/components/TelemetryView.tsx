import React, { useState } from "react";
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
} from "@rbx/foundation-ui";
import { environmentSpecs, siliconSpecs } from "../data/telemetry";
import type { HardwareSpec } from "../types";
import { useTheme } from "../context/ThemeContext";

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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { playSound } = useTheme();

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    playSound("pop");
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div>
      <div className="margin-bottom-medium">
        <h2 className="text-title-medium content-emphasis font-bold lowercase">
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
            className="bg-surface-100 hover:stroke-emphasis transition-colors"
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
                    copiedKey === spec.title
                      ? "icon-regular-check"
                      : "icon-regular-two-stacked-squares"
                  }
                  onClick={() => handleCopy(spec.subtitle, spec.title)}
                  className="shrink-0 lowercase"
                >
                  {copiedKey === spec.title ? "copied" : "copy"}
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
  return (
    <div className="flex flex-col gap-large">
      <TelemetrySection
        heading="desktop environment"
        subheading="nixos flake, hyprland wayland compositor, and quickshell"
        specs={environmentSpecs}
        badgeVariant="Standard"
      />
      <TelemetrySection
        heading="processor & silicon"
        subheading="alder lake cores, hybrid gpus, and battery sensors"
        specs={siliconSpecs}
        badgeVariant="Emphasis"
      />
    </div>
  );
}
