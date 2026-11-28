import React from "react";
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
  SegmentedControl,
  Toggle,
} from "@rbx/foundation-ui";
import { useTheme, ThemeMode } from "../context/ThemeContext";
import { themePresets } from "../data/themes";
import type { SwitchSound } from "../utils/audio";

export function SettingsDialog() {
  const {
    mode,
    setMode,
    presetId,
    setPresetId,
    customColor,
    isCustom,
    isSettingsOpen,
    setIsSettingsOpen,
    setIsCustomColorOpen,
    resetTheme,
    soundEnabled,
    setSoundEnabled,
    switchSound,
    setSwitchSound,
    isScanlinesEnabled,
    setIsScanlinesEnabled,
    setIsShortcutsOpen,
    playSound,
  } = useTheme();

  const handleOpenColorGenerator = () => {
    setIsSettingsOpen(false);
    setIsCustomColorOpen(true);
  };

  const handleOpenShortcuts = () => {
    setIsSettingsOpen(false);
    setIsShortcutsOpen(true);
  };

  return (
    <Dialog
      size="Medium"
      isModal={true}
      hasCloseAffordance={true}
      closeLabel="close settings"
      open={isSettingsOpen}
      onOpenChange={setIsSettingsOpen}
    >
      <DialogContent className="max-width-[620px] bg-surface-100 clip shadow-transient-high">
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-medium font-builder lowercase max-height-[78vh] overflow-y-auto">
          <div className="flex flex-col gap-xxsmall padding-right-[42px]">
            <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
              settings & preferences
            </DialogTitle>
            <p className="text-body-small content-muted margin-none">
              system appearance, tactile feedback, and terminal options.
            </p>
          </div>

          {/* Appearance Mode */}
          <div className="flex flex-col gap-small">
            <span className="text-label-medium content-sub lowercase">appearance mode</span>
            <SegmentedControl
              size="Medium"
              fillStyle="Filled"
              fillBehaviour="Fill"
              value={mode}
              onValueChange={(value) => setMode(value as ThemeMode)}
              items={[
                { value: "auto", label: "auto" },
                { value: "light", label: "light" },
                { value: "dark", label: "dark" },
              ]}
              aria-label="appearance mode"
            />
          </div>

          {/* Foundation Color Presets */}
          <div className="flex flex-col gap-small">
            <div className="flex items-center justify-between">
              <span className="text-label-medium content-sub lowercase">
                foundation color presets
              </span>
              {!isCustom && (
                <Badge label={presetId} size="XSmall" variant="Standard" shape="Box" />
              )}
            </div>
            <div className="flex flex-wrap gap-small">
              {themePresets.map((preset) => {
                const isSelected = !isCustom && presetId === preset.id;
                return (
                  <Chip
                    key={preset.id}
                    size="Medium"
                    variant="Standard"
                    text={preset.name}
                    isChecked={isSelected}
                    onCheckedChange={() => setPresetId(preset.id)}
                    leadingIconNode={
                      <span
                        className="size-300 radius-circle shrink-0 stroke-standard stroke-default"
                        style={{ backgroundColor: preset.accentColor }}
                      />
                    }
                    className="lowercase"
                  />
                );
              })}
            </div>
          </div>

          {/* Custom Canvas Color */}
          <div className="bg-shift-100 padding-medium radius-medium flex items-center justify-between gap-medium lowercase">
            <div className="flex items-center gap-medium min-width-0">
              <span
                className="size-800 radius-circle shrink-0 flex items-center justify-center stroke-standard stroke-default"
                style={{ backgroundColor: customColor }}
              >
                {isCustom && (
                  <Icon
                    name="icon-regular-check"
                    size="Small"
                    className="content-inverse-emphasis"
                  />
                )}
              </span>
              <div className="flex flex-col min-width-0">
                <span className="text-label-medium content-emphasis text-truncate-end">
                  procedural canvas color
                </span>
                <span className="text-caption-small content-sub text-truncate-end">
                  {isCustom
                    ? `active: ${customColor}`
                    : "generate full custom palette via hex code"}
                </span>
              </div>
            </div>

            <Button
              variant="Standard"
              size="Small"
              icon="icon-regular-paint-brush"
              onClick={handleOpenColorGenerator}
              className="shrink-0 lowercase"
            >
              {isCustom ? "edit" : "color wheel"}
            </Button>
          </div>

          {/* Tactile Mechanical Sounds */}
          <div className="bg-shift-100 padding-medium radius-medium flex flex-col gap-small lowercase">
            <Toggle
              size="Medium"
              placement="End"
              label="mechanical switch audio"
              hint="synthesized web audio key clicks on interaction"
              isChecked={soundEnabled}
              onCheckedChange={setSoundEnabled}
              className="width-full justify-between"
            />

            {soundEnabled && (
              <SegmentedControl
                size="Small"
                fillStyle="Filled"
                fillBehaviour="Fill"
                value={switchSound}
                onValueChange={(value) => setSwitchSound(value as SwitchSound)}
                items={[
                  { value: "thock", label: "thock" },
                  { value: "clicky", label: "clicky" },
                  { value: "pop", label: "pop" },
                ]}
                aria-label="switch sound profile"
              />
            )}
          </div>

          {/* CRT Scanlines & Shortcuts */}
          <div className="bg-shift-100 padding-medium radius-medium flex flex-col gap-small lowercase">
            <Toggle
              size="Medium"
              placement="End"
              label="crt scanline overlay"
              hint="retro terminal phosphor scanlines effect"
              isChecked={isScanlinesEnabled}
              onCheckedChange={setIsScanlinesEnabled}
              className="width-full justify-between"
            />

            <Divider />

            <div className="flex items-center justify-between gap-small">
              <span className="text-caption-small content-muted">
                hotkeys cheat sheet (press <kbd className="font-mono content-emphasis font-bold">?</kbd>)
              </span>
              <Button
                variant="Standard"
                size="Small"
                icon="icon-regular-keyboard"
                onClick={handleOpenShortcuts}
                className="lowercase"
              >
                view shortcuts
              </Button>
            </div>
          </div>
        </DialogBody>

        <Divider />

        <DialogFooter className="padding-x-xlarge padding-y-medium width-full flex flex-col gap-small lowercase bg-surface-100">
          <Button
            variant="Emphasis"
            size="Medium"
            onClick={() => {
              playSound("pop");
              setIsSettingsOpen(false);
            }}
            className="width-full lowercase"
          >
            done
          </Button>
          <Button
            variant="Standard"
            size="Medium"
            onClick={resetTheme}
            className="width-full lowercase"
          >
            reset default
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
