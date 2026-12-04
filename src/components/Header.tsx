import React, { useState, useEffect } from "react";
import {
  Avatar,
  Badge,
  Button,
  Divider,
  Icon,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProgressBar,
  StatusBadge,
  Toggle,
  Tooltip,
  TooltipTrigger,
} from "@rbx/foundation-ui";
import { useTheme } from "../context/ThemeContext";
import { BATTERY_THRESHOLD, useTelemetry } from "../context/TelemetryContext";

function formatClock() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function Header() {
  const [time, setTime] = useState(() => formatClock());
  const {
    setIsSettingsOpen,
    openSettings,
    avatarSrc,
    avatarInitials,
    setIsAvatarDialogOpen,
    setIsShortcutsOpen,
    soundEnabled,
    setSoundEnabled,
    playSound,
    pendingReboot,
  } = useTheme();

  const {
    batteryLevel,
    isPluggedIn,
    isThresholdReached,
    powerStatusLabel,
    cpuTemp,
    fanRpm,
    cpuFreqMhz,
    setIsPluggedIn,
    togglePluggedIn,
    rerollTelemetry,
  } = useTelemetry();

  useEffect(() => {
    const updateTime = () => setTime(formatClock());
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
          {pendingReboot && (
            <button
              type="button"
              onClick={() => openSettings("lab")}
              aria-label="open lab in settings for pending reboot"
              className="hidden sm:flex shrink-0 cursor-pointer bg-none stroke-none padding-none outline-none focus-visible:outline-focus radius-small"
            >
              <Badge
                label="reboot pending"
                size="XSmall"
                variant="Warning"
                shape="Box"
                className="font-mono"
              />
            </button>
          )}
        </div>

        {/* Telemetry + Charger Popover + Shortcuts + Settings */}
        <div className="flex items-center gap-xsmall shrink-0">
          <StatusBadge
            label={`online · ${time}`}
            variant="Success"
            size="Small"
            shape="Box"
            className="font-mono hidden sm:flex"
          />

          {/* Interactive Battery & AC Charger Dropdown */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={isPluggedIn ? "SoftEmphasis" : "Standard"}
                size="Small"
                icon="icon-regular-lightning-bolt"
                onClick={() => playSound("pop")}
                className="font-mono lowercase shrink-0"
                aria-label="battery and charger controls"
              >
                {batteryLevel}% {isPluggedIn ? (isThresholdReached ? "cap" : "chg") : "bat"}
              </Button>
            </PopoverTrigger>

            <PopoverContent
              side="bottom"
              align="end"
              sideOffset={8}
              ariaLabel="battery and charger control"
              className="bg-surface-100 stroke-standard stroke-default radius-large padding-medium shadow-transient-high width-[304px] max-width-[calc(100vw-24px)] lowercase"
            >
              <div className="flex flex-col gap-small">
                <div className="flex items-center justify-between gap-small">
                  <div className="flex items-center gap-xsmall">
                    <Icon
                      name="icon-regular-lightning-bolt"
                      size="Small"
                      className="content-system-emphasis"
                    />
                    <span className="text-label-medium font-extended content-emphasis">
                      power & battery
                    </span>
                  </div>
                  <StatusBadge
                    label={powerStatusLabel}
                    variant={
                      !isPluggedIn
                        ? "Warning"
                        : isThresholdReached
                        ? "Emphasis"
                        : "Success"
                    }
                    size="XSmall"
                    shape="Box"
                    className="font-mono"
                  />
                </div>

                <div className="bg-shift-100 padding-small radius-medium flex flex-col gap-xsmall">
                  <div className="flex items-center justify-between font-mono text-caption-small">
                    <span className="content-emphasis font-bold">{batteryLevel}%</span>
                    <span className="content-muted">
                      simulated · {BATTERY_THRESHOLD}% cap
                    </span>
                  </div>
                  <ProgressBar
                    variant="Determinate"
                    value={batteryLevel}
                    ariaLabel={`battery charge ${batteryLevel}%`}
                  />
                  <div className="flex items-center justify-between font-mono text-caption-small content-muted padding-top-xxsmall">
                    <span>{cpuTemp.toFixed(1)}°c</span>
                    <span>{fanRpm} rpm</span>
                    <span>{cpuFreqMhz} mhz</span>
                  </div>
                </div>

                <Toggle
                  size="Small"
                  placement="End"
                  label={isPluggedIn ? "charger plugged in" : "on battery"}
                  hint={`stops charging at ${BATTERY_THRESHOLD}% threshold`}
                  isChecked={isPluggedIn}
                  onCheckedChange={(checked) => {
                    playSound("clicky");
                    setIsPluggedIn(checked);
                  }}
                  className="width-full"
                />

                <Divider />

                <div className="flex items-center gap-xsmall">
                  <Button
                    variant={isPluggedIn ? "Standard" : "Emphasis"}
                    size="Small"
                    onClick={() => {
                      playSound("clicky");
                      togglePluggedIn();
                    }}
                    className="grow-1 lowercase"
                  >
                    {isPluggedIn ? "disconnect" : "plug in ac"}
                  </Button>
                  <Button
                    variant="Standard"
                    size="Small"
                    icon="icon-regular-arrow-rotate-right"
                    onClick={() => {
                      playSound("pop");
                      rerollTelemetry();
                    }}
                    className="lowercase shrink-0"
                  >
                    reroll
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <div className="hidden md:flex items-center gap-xsmall shrink-0">
            <Badge
              icon="icon-regular-speedometer"
              label={`${Math.round(cpuTemp)}°c`}
              size="Small"
              variant={cpuTemp >= 66 ? "Alert" : cpuTemp >= 56 ? "Warning" : "Neutral"}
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
                    playSound("clicky", next);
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
