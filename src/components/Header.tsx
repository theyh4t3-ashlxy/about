import React, { useState, useEffect } from "react";
import {
  Avatar,
  Badge,
  Button,
  IconButton,
  StatusBadge,
  Tooltip,
  TooltipTrigger,
} from "@rbx/foundation-ui";
import { useTheme } from "../context/ThemeContext";

export function Header() {
  const [time, setTime] = useState("");
  const {
    setIsSettingsOpen,
    avatarSrc,
    avatarInitials,
    setIsAvatarDialogOpen,
    setIsShortcutsOpen,
    soundEnabled,
    setSoundEnabled,
    playSound,
  } = useTheme();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="width-full bg-surface-100 stroke-b sticky top-[0] [z-index:50] lowercase">
      <div className="max-width-[1024px] width-full margin-x-auto padding-x-medium padding-y-small flex items-center justify-between gap-small">
        {/* Brand + Avatar */}
        <div className="flex items-center gap-small min-width-0">
          <Tooltip position="bottom-start" title="switch persona & mood">
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  playSound("pop");
                  setIsAvatarDialogOpen(true);
                }}
                className="group cursor-pointer padding-none stroke-none bg-none outline-none focus-visible:outline-focus radius-circle flex items-center shrink-0"
                aria-label="switch persona & mood"
              >
                <Avatar
                  src={avatarSrc}
                  initials={avatarInitials}
                  size="Small"
                  hasBorder={true}
                  alt="ashley"
                  className="shrink-0"
                />
              </button>
            </TooltipTrigger>
          </Tooltip>
          <span className="font-extended text-title-medium content-emphasis text-truncate-end">
            ashley
          </span>
        </div>

        {/* Telemetry + Shortcuts + Settings */}
        <div className="flex items-center gap-xsmall shrink-0">
          <StatusBadge
            label={`online · ${time || "21:00"}`}
            variant="Success"
            size="Small"
            shape="Box"
            className="font-mono"
          />

          <div className="hidden md:flex items-center gap-xsmall shrink-0">
            <Badge
              icon="icon-regular-lightning-bolt"
              label="35% juice"
              size="Small"
              variant="Neutral"
              shape="Box"
              className="font-mono"
            />
            <Badge
              icon="icon-regular-speedometer"
              label="52°c"
              size="Small"
              variant="Warning"
              shape="Box"
              className="font-mono"
            />
          </div>

          <div className="hidden sm:flex items-center gap-xsmall shrink-0">
            <Tooltip
              position="bottom-center"
              title={soundEnabled ? "mute clicks (m)" : "enable clicks (m)"}
            >
              <TooltipTrigger asChild>
                <IconButton
                  variant="Standard"
                  size="Small"
                  icon={soundEnabled ? "icon-regular-speaker" : "icon-regular-speaker-slash"}
                  ariaLabel={soundEnabled ? "mute mechanical clicks" : "enable mechanical clicks"}
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    playSound("clicky");
                  }}
                />
              </TooltipTrigger>
            </Tooltip>

            <Tooltip position="bottom-center" title="keyboard shortcuts (?)">
              <TooltipTrigger asChild>
                <IconButton
                  variant="Standard"
                  size="Small"
                  icon="icon-regular-keyboard"
                  ariaLabel="keyboard shortcuts"
                  onClick={() => {
                    playSound("pop");
                    setIsShortcutsOpen(true);
                  }}
                />
              </TooltipTrigger>
            </Tooltip>
          </div>

          <Button
            variant="Standard"
            size="Small"
            icon="icon-regular-gear"
            onClick={() => {
              playSound("pop");
              setIsSettingsOpen(true);
            }}
            className="lowercase shrink-0"
          >
            settings
          </Button>
        </div>
      </div>
    </header>
  );
}
