import React, { useState } from "react";
import {
  Badge,
  Button,
  Chip,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  Icon,
  List,
  ListItem,
  ListItemChevronTrailingAccessory,
  StatusBadge,
  StatusIndicator,
} from "@rbx/foundation-ui";
import { anomaliesData } from "../data/anomalies";
import type { AnomalyItem } from "../types";
import { useTheme } from "../context/ThemeContext";

export function AnomaliesView() {
  const [selectedAnomaly, setSelectedAnomaly] = useState<AnomalyItem | null>(null);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const { playSound } = useTheme();

  const visibleItems = anomaliesData.filter((item) => {
    if (statusFilter === "all") return true;
    return item.status === statusFilter;
  });

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag);
    playSound("pop");
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(null), 1500);
  };

  return (
    <div className="flex flex-col gap-medium">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-small">
        <div>
          <h2 className="text-title-medium content-emphasis font-bold lowercase">
            known issues
          </h2>
          <p className="text-body-medium content-muted lowercase">
            bug tracker and desktop quirks
          </p>
        </div>

        <div className="flex items-center gap-xsmall">
          {(["all", "open", "resolved"] as const).map((status) => (
            <Chip
              key={status}
              size="Small"
              variant="Standard"
              text={status}
              isChecked={statusFilter === status}
              onCheckedChange={() => {
                playSound("pop");
                setStatusFilter(status);
              }}
              className="lowercase"
            />
          ))}
        </div>
      </div>

      <List className="bg-surface-100 stroke-standard stroke-default hover:stroke-emphasis transition-colors duration-200 ease-standard-out radius-large clip">
        {visibleItems.map((item, idx) => {
          const isResolved = item.status === "resolved";
          const isPushed = item.status === "pushed";

          return (
            <ListItem
              key={item.id}
              isContained={true}
              size="Medium"
              divider={idx < visibleItems.length - 1 ? "Full" : "None"}
              leading={
                <StatusIndicator
                  variant="Dot"
                  color={isResolved ? "Success" : isPushed ? "Emphasis" : "Warning"}
                  size="Medium"
                />
              }
              title={item.title}
              metadata={item.affectedComponent}
              description={item.description}
              trailing={
                <div className="flex items-center gap-small">
                  <StatusBadge
                    label={item.tag}
                    size="Small"
                    variant={isResolved ? "Success" : isPushed ? "Emphasis" : "Warning"}
                    shape="Box"
                    className="font-mono"
                  />
                  <ListItemChevronTrailingAccessory />
                </div>
              }
              onSelect={() => {
                playSound("pop");
                setSelectedAnomaly(item);
              }}
            />
          );
        })}
      </List>

      {/* Foundation Dialog popup for incident postmortems */}
      {selectedAnomaly && (
        <Dialog
          size="Large"
          isModal={true}
          hasCloseAffordance={true}
          closeLabel="Close dialog"
          open={!!selectedAnomaly}
          onOpenChange={(open) => !open && setSelectedAnomaly(null)}
        >
          <DialogContent className="max-width-[576px] bg-surface-100 clip shadow-transient-high">
            <div className="bg-surface-200 stroke-b padding-x-xlarge padding-y-medium flex items-center padding-right-[64px] shrink-0">
              <div className="flex items-center gap-small">
                <div className="padding-small radius-small bg-surface-100 stroke-standard stroke-default shrink-0">
                  <Icon name="icon-regular-bug" size="Large" className="content-emphasis" />
                </div>
                <div>
                  <div className="flex items-center gap-xsmall">
                    <StatusIndicator
                      variant="Dot"
                      color={
                        selectedAnomaly.status === "resolved"
                          ? "Success"
                          : selectedAnomaly.status === "pushed"
                          ? "Emphasis"
                          : "Warning"
                      }
                      size="Small"
                    />
                    <span className="text-title-medium font-medium content-emphasis">
                      {selectedAnomaly.title}
                    </span>
                  </div>
                  <p className="text-caption-large font-mono content-muted margin-none margin-top-xxsmall">
                    status: {selectedAnomaly.status}
                  </p>
                </div>
              </div>
            </div>

            <DialogBody className="padding-xlarge flex flex-col gap-medium max-height-[70vh] overflow-y-auto">
              {selectedAnomaly.previewMedia && (
                <div className="shrink-0 clip radius-medium stroke-standard stroke-default bg-surface-0 shadow-sm flex flex-col items-center">
                  <div className="width-full bg-surface-200 padding-medium flex items-center justify-center">
                    <img
                      src={selectedAnomaly.previewMedia.src}
                      alt={selectedAnomaly.previewMedia.caption}
                      className="max-height-[240px] max-width-full radius-small object-contain shadow-sm"
                    />
                  </div>
                  <div className="width-full padding-x-medium padding-y-small bg-surface-100 stroke-t flex items-center justify-between text-caption-large font-mono content-muted">
                    <span className="text-truncate-end margin-right-small">
                      {selectedAnomaly.previewMedia.caption}
                    </span>
                    <Badge label="resolved" size="Small" variant="Success" />
                  </div>
                </div>
              )}

              <div className="shrink-0 flex flex-col gap-xxsmall">
                <DialogTitle className="text-heading-small margin-none content-emphasis font-extended lowercase">
                  overview
                </DialogTitle>
                <p className="text-body-medium margin-none content-default leading-relaxed">
                  {selectedAnomaly.description}
                </p>
              </div>

              {selectedAnomaly.affectedComponent && (
                <div className="shrink-0 padding-medium radius-medium bg-surface-0 stroke-standard stroke-default flex flex-col gap-xxsmall">
                  <span className="text-label-small content-muted font-semibold lowercase">
                    affected component
                  </span>
                  <span className="text-body-medium font-mono content-emphasis">
                    {selectedAnomaly.affectedComponent}
                  </span>
                </div>
              )}

              {selectedAnomaly.postmortem && (
                <div className="shrink-0 padding-medium radius-medium bg-surface-0 stroke-standard stroke-default border-y-0 border-r-0 border-l-[4px] border-l-[var(--color-system-emphasis)]">
                  <span className="text-label-small content-muted font-semibold lowercase block margin-bottom-xxsmall">
                    root cause & fix
                  </span>
                  <p className="text-body-medium margin-none content-default font-mono leading-relaxed">
                    {selectedAnomaly.postmortem}
                  </p>
                </div>
              )}
            </DialogBody>

            <Divider />

            <DialogFooter className="padding-x-xlarge padding-y-medium flex items-center justify-between bg-surface-100">
              <Button
                variant="Standard"
                size="Medium"
                onClick={() => setSelectedAnomaly(null)}
                className="lowercase"
              >
                close
              </Button>

              <Button
                variant="Standard"
                size="Medium"
                icon={
                  copiedTag === selectedAnomaly.tag
                    ? "icon-regular-check"
                    : "icon-regular-two-stacked-squares"
                }
                onClick={() => handleCopyTag(selectedAnomaly.tag)}
                className="lowercase"
              >
                {copiedTag === selectedAnomaly.tag ? "copied" : "copy tag"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
