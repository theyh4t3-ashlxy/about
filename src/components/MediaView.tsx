import React, { useState, useRef, useEffect } from "react";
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
  Media,
} from "@rbx/foundation-ui";
import { mediaData } from "../data/media";
import type { MediaCaptureItem } from "../types";
import { useTheme } from "../context/ThemeContext";

export function MediaView() {
  const [selectedItem, setSelectedItem] = useState<MediaCaptureItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});
  const [failedModalSrc, setFailedModalSrc] = useState<string | null>(null);
  const { playSound } = useTheme();
  const dialogBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isDialogOpen && dialogBodyRef.current) {
      dialogBodyRef.current.querySelectorAll("video").forEach((vid) => {
        try {
          vid.pause();
        } catch {
          // Ignore pause errors
        }
      });
    }
  }, [isDialogOpen]);

  const openCapture = (item: MediaCaptureItem) => {
    playSound("pop");
    setFailedModalSrc(null);
    setSelectedItem(item);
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
    <div className="flex flex-col gap-large lowercase">
      <div className="flex flex-col gap-xxsmall">
        <h2 className="text-heading-small font-extended content-emphasis">captures</h2>
        <p className="text-body-medium content-muted">
          desktop screenshots, compositor recordings, and wallpapers
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-large">
        {mediaData.map((item) => (
          <Card
            key={item.id}
            variant="Standard"
            density="Compact"
            className="group bg-surface-100 hover:stroke-emphasis transition-colors duration-200 ease-standard-out flex flex-col justify-between"
          >
            <div className="flex flex-col gap-small height-full justify-between">
              <div className="flex flex-row items-start justify-between gap-small">
                <div className="flex flex-col gap-xxsmall min-width-0">
                  <span className="text-label-medium content-emphasis text-truncate-end text-no-wrap">
                    {item.title}
                  </span>
                  <span className="text-caption-small content-muted text-truncate-end text-no-wrap">
                    {item.subtitle}
                  </span>
                </div>

                <Badge
                  label={item.tag}
                  size="XSmall"
                  variant="Standard"
                  className="shrink-0 font-mono"
                />
              </div>

              <div className="flex flex-col gap-small margin-top-auto">
                <div className="relative width-full radius-medium overflow-hidden clip aspect-video bg-surface-200 stroke-standard stroke-default">
                  {failedThumbIds[item.id] ? (
                    <div className="width-full height-full flex flex-col items-center justify-center gap-xsmall content-muted">
                      <Icon name="icon-regular-photo-camera" size="Medium" />
                      <span className="text-caption-small font-mono">asset unavailable</span>
                    </div>
                  ) : item.type === "video" ? (
                    <div className="width-full height-full relative flex items-center justify-center">
                      <video
                        src={item.src}
                        muted
                        preload="metadata"
                        onError={() =>
                          setFailedThumbIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="width-full height-full object-cover opacity-80"
                      />
                      <div className="absolute inset-[0] flex items-center justify-center bg-[rgba(0,0,0,0.35)]">
                        <IconButton
                          icon="icon-regular-play-large"
                          ariaLabel={`play ${item.title}`}
                          variant="OverMedia"
                          size="Medium"
                          isCircular={true}
                          onClick={() => openCapture(item)}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCapture(item)}
                      className="width-full height-full padding-none stroke-none bg-none cursor-pointer block overflow-hidden"
                      aria-label={`inspect ${item.title}`}
                    >
                      <Media
                        aspectRatio="16:9"
                        src={item.src}
                        alt={item.title}
                        onError={() =>
                          setFailedThumbIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="width-full height-full object-cover motion-safe:transition-transform duration-200 ease-standard-out group-hover:scale-105"
                      />
                    </button>
                  )}
                </div>

                <div className="flex flex-row items-center justify-between gap-small padding-top-xsmall stroke-t">
                  <div className="flex flex-col min-width-0">
                    <span className="text-caption-small content-muted font-mono text-truncate-end">
                      {item.resolution}
                    </span>
                    <span className="text-caption-small content-muted text-truncate-end">
                      {item.timestamp}
                    </span>
                  </div>

                  <Button
                    variant="Standard"
                    size="Small"
                    onClick={() => openCapture(item)}
                    className="shrink-0 lowercase"
                  >
                    inspect
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Keep Dialog always mounted so Radix close animations execute smoothly */}
      <Dialog
        size="Large"
        isModal={true}
        hasCloseAffordance={true}
        closeLabel="close"
        open={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
      >
        <DialogContent className="relative radius-large bg-surface-100 stroke-muted stroke-standard shadow-transient-high clip">
          {selectedItem ? (
            <>
              <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-large lowercase max-height-[75vh] overflow-y-auto">
                <div ref={dialogBodyRef} className="flex flex-col gap-large">
                <div className="flex flex-col gap-xsmall padding-right-[42px]">
                  <DialogTitle className="text-heading-small margin-none content-emphasis font-extended">
                    {selectedItem.title}
                  </DialogTitle>
                  <p className="text-body-medium content-muted margin-none">
                    {selectedItem.subtitle}
                  </p>
                </div>

                <div className="width-full radius-medium overflow-hidden clip bg-surface-0 flex items-center justify-center stroke-standard stroke-default min-height-[160px]">
                  {failedModalSrc === selectedItem.src ? (
                    <div className="flex flex-col items-center gap-xsmall content-muted padding-y-xlarge">
                      <Icon name="icon-regular-photo-camera" size="Large" />
                      <span className="text-caption-large font-mono">
                        failed to load media asset
                      </span>
                    </div>
                  ) : selectedItem.type === "video" ? (
                    <video
                      src={selectedItem.src}
                      controls
                      autoPlay
                      onError={() => setFailedModalSrc(selectedItem.src)}
                      className="max-height-[50vh] width-full object-contain"
                    />
                  ) : (
                    <img
                      src={selectedItem.src}
                      alt={selectedItem.title}
                      onError={() => setFailedModalSrc(selectedItem.src)}
                      className="max-height-[50vh] width-full object-contain"
                    />
                  )}
                </div>

                <div className="bg-shift-100 padding-medium radius-medium">
                  <p className="text-body-medium content-default font-mono margin-none">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-small">
                  <div className="bg-shift-100 padding-small radius-small flex flex-col gap-y-xsmall">
                    <span className="text-caption-small content-muted">resolution</span>
                    <span className="text-label-medium content-emphasis font-mono">
                      {selectedItem.resolution}
                    </span>
                  </div>
                  <div className="bg-shift-100 padding-small radius-small flex flex-col gap-y-xsmall">
                    <span className="text-caption-small content-muted">type</span>
                    <span className="text-label-medium content-emphasis font-mono">
                      {selectedItem.type}
                    </span>
                  </div>
                  <div className="bg-shift-100 padding-small radius-small flex flex-col gap-y-xsmall">
                    <span className="text-caption-small content-muted">captured</span>
                    <span className="text-label-medium content-emphasis font-mono">
                      {selectedItem.timestamp}
                    </span>
                  </div>
                </div>
                </div>
              </DialogBody>

              <Divider />

              <DialogFooter className="padding-x-xlarge padding-y-medium width-full flex flex-col sm:flex-row gap-small justify-between lowercase bg-surface-100">
                <Button
                  variant="Emphasis"
                  size="Medium"
                  onClick={() => handleDialogOpenChange(false)}
                  className="width-full sm:width-auto lowercase"
                >
                  close
                </Button>

                <Button
                  as="a"
                  href={selectedItem.src}
                  target="_blank"
                  rel="noreferrer"
                  variant="Standard"
                  size="Medium"
                  icon="icon-regular-arrow-up-right-from-square"
                  className="width-full sm:width-auto lowercase"
                >
                  open raw asset
                </Button>
              </DialogFooter>
            </>
          ) : (
            <DialogTitle hidden>capture preview</DialogTitle>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
