import React, { useState } from "react";
import {
  Badge,
  Button,
  Card,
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
import type { AnomalyItem } from "../types";
import { useTheme } from "../context/ThemeContext";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";

interface IssuesViewProps {
  issues: AnomalyItem[];
  isLoading: boolean;
  error: string | null;
  emptyFallback: string;
  onRefresh: () => void;
}

export function IssuesView({
  issues,
  isLoading,
  error,
  emptyFallback,
  onRefresh,
}: IssuesViewProps) {
  const [selectedIssue, setSelectedIssue] = useState<AnomalyItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { playSound } = useTheme();
  const { copiedId, failedId, copy, resetCopyState } = useCopyToClipboard();

  const openIssueModal = (item: AnomalyItem) => {
    playSound("pop");
    resetCopyState();
    setSelectedIssue(item);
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
            issues
          </h2>
          <p className="text-body-medium content-muted lowercase">
            live github issues across @theyh4t3-ashlxy
          </p>
        </div>

        <div className="flex items-center gap-xsmall">
          <Badge
            label={isLoading ? "syncing" : error ? "rate limited" : `${issues.length} open`}
            size="Small"
            variant={error ? "Warning" : issues.length > 0 ? "Warning" : "Success"}
            shape="Box"
            className="font-mono"
          />
          <IconButton
            icon="icon-regular-arrow-rotate-right"
            size="Small"
            variant="Standard"
            ariaLabel="refresh github issues"
            onClick={() => {
              playSound("pop");
              onRefresh();
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col gap-small">
            <Skeleton className="height-[48px] width-full radius-medium" />
            <Skeleton className="height-[48px] width-full radius-medium" />
          </div>
        </Card>
      ) : error ? (
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col items-center justify-center gap-small padding-y-large text-center">
            <Icon name="icon-regular-bug" size="Large" className="content-muted" />
            <p className="text-body-medium font-mono content-muted lowercase margin-none">
              {error}
            </p>
            <Button
              variant="Standard"
              size="Small"
              onClick={() => {
                playSound("pop");
                onRefresh();
              }}
              className="lowercase"
            >
              retry
            </Button>
          </div>
        </Card>
      ) : issues.length === 0 ? (
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col items-center justify-center gap-small padding-y-large text-center">
            <Icon name="icon-regular-bug" size="Large" className="content-muted" />
            <p className="text-body-large font-mono content-muted margin-none">
              {emptyFallback}
            </p>
            <Button
              variant="Standard"
              size="Small"
              onClick={() => {
                playSound("pop");
                onRefresh();
              }}
              className="lowercase"
            >
              check again
            </Button>
          </div>
        </Card>
      ) : (
        <List className="bg-surface-100 stroke-standard stroke-default hover:stroke-emphasis transition-colors duration-200 ease-standard-out radius-large clip">
          {issues.map((item, idx) => (
            <ListItem
              key={item.id}
              isContained={true}
              size="Medium"
              divider={idx < issues.length - 1 ? "Full" : "None"}
              leading={<StatusIndicator variant="Dot" color="Warning" size="Medium" />}
              title={item.title}
              metadata={item.affectedComponent}
              description={item.description}
              trailing={
                <div className="flex items-center gap-small">
                  <StatusBadge
                    label={item.tag}
                    size="Small"
                    variant="Warning"
                    shape="Box"
                    className="font-mono"
                  />
                  <ListItemChevronTrailingAccessory />
                </div>
              }
              onSelect={() => openIssueModal(item)}
            />
          ))}
        </List>
      )}

      <Dialog
        size="Large"
        isModal={true}
        hasCloseAffordance={true}
        closeLabel="Close dialog"
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
      >
        <DialogContent className="max-width-[576px] bg-surface-100 clip shadow-transient-high">
          {selectedIssue ? (
            <>
              <div className="bg-surface-200 stroke-b padding-x-xlarge padding-y-medium flex items-center padding-right-[64px] shrink-0">
                <div className="flex items-center gap-small min-width-0">
                  <div className="padding-small radius-small bg-surface-100 stroke-standard stroke-default shrink-0">
                    <Icon name="icon-regular-bug" size="Large" className="content-emphasis" />
                  </div>
                  <div className="min-width-0">
                    <div className="flex items-center gap-xsmall">
                      <StatusIndicator variant="Dot" color="Warning" size="Small" />
                      <span className="text-title-medium font-medium content-emphasis text-truncate-end">
                        {selectedIssue.title}
                      </span>
                    </div>
                    <p className="text-caption-large font-mono content-muted margin-none margin-top-xxsmall">
                      {selectedIssue.affectedComponent}
                    </p>
                  </div>
                </div>
              </div>

              <DialogBody className="padding-xlarge flex flex-col gap-medium max-height-[70vh] overflow-y-auto">
                <div className="shrink-0 flex flex-col gap-xxsmall">
                  <DialogTitle className="text-heading-small margin-none content-emphasis font-extended lowercase">
                    details
                  </DialogTitle>
                  <p className="text-body-medium margin-none content-default font-mono leading-relaxed whitespace-pre-wrap">
                    {selectedIssue.postmortem}
                  </p>
                </div>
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
                  {selectedIssue.url && (
                    <Button
                      variant="Emphasis"
                      size="Medium"
                      icon="icon-regular-arrow-up-right-from-square"
                      onClick={() => {
                        playSound("pop");
                        window.open(selectedIssue.url, "_blank", "noopener,noreferrer");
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
                      copiedId === selectedIssue.id
                        ? "icon-regular-check"
                        : "icon-regular-two-stacked-squares"
                    }
                    onClick={() => {
                      playSound("pop");
                      void copy(selectedIssue.tag, selectedIssue.id);
                    }}
                    className="lowercase"
                  >
                    {copiedId === selectedIssue.id
                      ? "copied"
                      : failedId === selectedIssue.id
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
