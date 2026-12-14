import React, { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Chip,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  Icon,
  IconButton,
  List,
  ListItem,
  ListItemChevronTrailingAccessory,
  Skeleton,
  StatusBadge,
  StatusIndicator,
} from "@rbx/foundation-ui";
import { anomaliesData } from "../data/anomalies";
import type { AnomalyItem } from "../types";
import { useTheme } from "../context/ThemeContext";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";
import { useGitHubIssues } from "../hooks/useGitHubIssues";

export function AnomaliesView() {
  const [selectedAnomaly, setSelectedAnomaly] = useState<AnomalyItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const { playSound } = useTheme();
  const { copiedId, failedId, copy, resetCopyState } = useCopyToClipboard();
  const {
    issues: githubIssues,
    isLoading: isGithubLoading,
    error: githubError,
    emptyFallback,
    refetch: refetchGithub,
  } = useGitHubIssues();

  const visibleGithubIssues = githubIssues.filter((item) => {
    if (statusFilter === "all") return true;
    return item.status === statusFilter;
  });

  const visibleItems = anomaliesData.filter((item) => {
    if (statusFilter === "all") return true;
    return item.status === statusFilter;
  });

  const openAnomalyModal = (item: AnomalyItem) => {
    playSound("pop");
    resetCopyState();
    setFailedPreviewSrc(null);
    setSelectedAnomaly(item);
    setIsDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      playSound("pop");
      setIsDialogOpen(false);
    } else {
      setIsDialogOpen(true);
    }
  };

  return (
    <div className="flex flex-col gap-medium">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-small">
        <div>
          <h2 className="text-heading-small font-extended content-emphasis lowercase">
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

      <Card variant="Standard" density="Default" className="bg-surface-100">
        <div className="flex items-center justify-between gap-small padding-bottom-small stroke-b">
          <div className="flex items-center gap-xsmall">
            <Icon name="icon-regular-bug" size="Small" className="content-emphasis" />
            <span className="text-label-medium content-emphasis lowercase">
              github issues (@theyh4t3-ashlxy)
            </span>
          </div>
          <div className="flex items-center gap-xsmall">
            <Badge
              label={
                isGithubLoading
                  ? "syncing"
                  : githubError
                  ? "offline"
                  : `${visibleGithubIssues.length}`
              }
              size="XSmall"
              variant={githubError ? "Warning" : "Standard"}
              className="font-mono"
            />
            <IconButton
              icon="icon-regular-arrow-rotate-right"
              size="XSmall"
              variant="Standard"
              ariaLabel="refresh github issues"
              onClick={() => {
                playSound("pop");
                refetchGithub();
              }}
            />
          </div>
        </div>

        <div className="padding-top-small">
          {isGithubLoading ? (
            <div className="flex flex-col gap-xsmall">
              <Skeleton className="height-[40px] width-full radius-medium" />
              <Skeleton className="height-[40px] width-full radius-medium" />
            </div>
          ) : githubError ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small padding-y-small">
              <span className="text-body-small font-mono content-muted lowercase">
                {githubError} — couldn't reach github
              </span>
              <Button
                variant="Standard"
                size="XSmall"
                onClick={() => {
                  playSound("pop");
                  refetchGithub();
                }}
                className="lowercase shrink-0"
              >
                retry
              </Button>
            </div>
          ) : visibleGithubIssues.length === 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small padding-y-small">
              <span className="text-body-medium font-mono content-muted">
                {emptyFallback}
              </span>
              <Button
                variant="Standard"
                size="XSmall"
                onClick={() => {
                  playSound("pop");
                  refetchGithub();
                }}
                className="lowercase shrink-0"
              >
                check again
              </Button>
            </div>
          ) : (
            <List className="bg-surface-0 stroke-standard stroke-default radius-medium clip">
              {visibleGithubIssues.map((item, idx) => {
                const isResolved = item.status === "resolved";

                return (
                  <ListItem
                    key={item.id}
                    isContained={true}
                    size="Medium"
                    divider={idx < visibleGithubIssues.length - 1 ? "Full" : "None"}
                    leading={
                      <StatusIndicator
                        variant="Dot"
                        color={isResolved ? "Success" : "Warning"}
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
                          variant={isResolved ? "Success" : "Warning"}
                          shape="Box"
                          className="font-mono"
                        />
                        <ListItemChevronTrailingAccessory />
                      </div>
                    }
                    onSelect={() => openAnomalyModal(item)}
                  />
                );
              })}
            </List>
          )}
        </div>
      </Card>

      {visibleItems.length === 0 ? (
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col items-center justify-center gap-small padding-y-large text-center">
            <Icon name="icon-regular-bug" size="Large" className="content-muted" />
            <p className="text-body-medium content-muted lowercase">
              no issues marked as {statusFilter}
            </p>
            <Button
              variant="Standard"
              size="Small"
              onClick={() => {
                playSound("pop");
                setStatusFilter("all");
              }}
              className="lowercase"
            >
              show all
            </Button>
          </div>
        </Card>
      ) : (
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
                onSelect={() => openAnomalyModal(item)}
              />
            );
          })}
        </List>
      )}

      {/* Keep Dialog always mounted so close fade-out & scale-out run cleanly */}
      <Dialog
        size="Large"
        isModal={true}
        hasCloseAffordance={true}
        closeLabel="Close dialog"
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
      >
        <DialogContent className="max-width-[576px] bg-surface-100 clip shadow-transient-high">
          {selectedAnomaly ? (
            <>
              <div className="bg-surface-200 stroke-b padding-x-xlarge padding-y-medium flex items-center padding-right-[64px] shrink-0">
                <div className="flex items-center gap-small min-width-0">
                  <div className="padding-small radius-small bg-surface-100 stroke-standard stroke-default shrink-0">
                    <Icon name="icon-regular-bug" size="Large" className="content-emphasis" />
                  </div>
                  <div className="min-width-0">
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
                      <span className="text-title-medium font-medium content-emphasis text-truncate-end">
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
                    <div className="width-full bg-surface-200 padding-medium flex items-center justify-center min-height-[120px]">
                      {failedPreviewSrc === selectedAnomaly.previewMedia.src ? (
                        <div className="flex flex-col items-center gap-xsmall content-muted padding-y-medium">
                          <Icon name="icon-regular-photo-camera" size="Large" />
                          <span className="text-caption-medium font-mono">
                            preview unavailable
                          </span>
                        </div>
                      ) : (
                        <img
                          src={selectedAnomaly.previewMedia.src}
                          alt={selectedAnomaly.previewMedia.caption}
                          onError={() =>
                            setFailedPreviewSrc(selectedAnomaly.previewMedia!.src)
                          }
                          className="max-height-[240px] max-width-full radius-small object-contain shadow-sm"
                        />
                      )}
                    </div>
                    <div className="width-full padding-x-medium padding-y-small bg-surface-100 stroke-t flex items-center justify-between text-caption-large font-mono content-muted">
                      <span className="text-truncate-end margin-right-small">
                        {selectedAnomaly.previewMedia.caption}
                      </span>
                      <Badge
                        label={selectedAnomaly.status}
                        size="Small"
                        variant={selectedAnomaly.status === "resolved" ? "Success" : "Warning"}
                        className="font-mono"
                      />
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
                  onClick={() => handleDialogOpenChange(false)}
                  className="lowercase"
                >
                  close
                </Button>

                <div className="flex items-center gap-xsmall">
                  {selectedAnomaly.url && (
                    <Button
                      variant="Emphasis"
                      size="Medium"
                      icon="icon-regular-arrow-up-right-from-square"
                      onClick={() => {
                        playSound("pop");
                        window.open(selectedAnomaly.url, "_blank", "noopener,noreferrer");
                      }}
                      className="lowercase"
                    >
                      view on github
                    </Button>
                  )}

                  <Button
                    variant="Standard"
                    size="Medium"
                    icon={
                      copiedId === selectedAnomaly.id
                        ? "icon-regular-check"
                        : "icon-regular-two-stacked-squares"
                    }
                    onClick={() => {
                      playSound("pop");
                      void copy(selectedAnomaly.tag, selectedAnomaly.id);
                    }}
                    className="lowercase"
                  >
                    {copiedId === selectedAnomaly.id
                      ? "copied"
                      : failedId === selectedAnomaly.id
                      ? "failed"
                      : "copy tag"}
                  </Button>
                </div>
              </DialogFooter>
            </>
          ) : (
            <DialogTitle hidden>issue details</DialogTitle>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
