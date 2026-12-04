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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
} from "@rbx/foundation-ui";
import { SettingsTab, useTheme, ThemeMode } from "../context/ThemeContext";
import { themeCategories, themePresets } from "../data/themes";
import { getAccessibleForeground } from "../utils/color";
import type { SwitchSound } from "../utils/audio";
import { LabView } from "./LabView";

export function SettingsDialog() {
  const {
    mode,
    setMode,
    presetId,
    setPresetId,
    activePreset,
    isDarkActive,
    customColor,
    isCustom,
    isHalloweenTheme,
    showHalloweenBg,
    setShowHalloweenBg,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsTab,
    setSettingsTab,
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
    pendingReboot,
    isVolatilePreview,
    triggerReboot,
  } = useTheme();

  const handleOpenColorGenerator = () => {
    playSound("pop");
    setIsSettingsOpen(false);
    setIsCustomColorOpen(true);
  };

  const handleOpenShortcuts = () => {
    playSound("pop");
    setIsSettingsOpen(false);
    setIsShortcutsOpen(true);
  };

  return (
    <Dialog
      size="Large"
      isModal={true}
      hasCloseAffordance={true}
      closeLabel="close settings"
      open={isSettingsOpen}
      onOpenChange={setIsSettingsOpen}
    >
      <DialogContent className="max-width-[760px] bg-surface-100 clip shadow-transient-high">
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-medium font-sans lowercase max-height-[78vh] overflow-y-auto">
          <div className="flex flex-col gap-xxsmall padding-right-[42px]">
            <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
              settings & preferences
            </DialogTitle>
            <p className="text-body-small content-muted margin-none">
              system appearance, roblox+ palettes, tactile feedback, and customization lab.
            </p>
          </div>

          <Tabs
            value={settingsTab}
            onValueChange={(value) => setSettingsTab(value as SettingsTab)}
            size="Small"
            variant="Contained"
            fitBehavior="Fill"
            className="width-full"
          >
            <TabsList className="margin-bottom-medium">
              <TabsTrigger value="preferences">
                <Icon name="icon-regular-gear" size="Small" />
                <span>preferences</span>
              </TabsTrigger>
              <TabsTrigger value="lab">
                <Icon name="icon-regular-paint-brush" size="Small" />
                <span>lab</span>
                {pendingReboot ? (
                  <Badge
                    label="pending"
                    size="XSmall"
                    variant="Warning"
                    shape="Box"
                    className="margin-left-xsmall font-mono"
                  />
                ) : isVolatilePreview ? (
                  <Badge
                    label="preview"
                    size="XSmall"
                    variant="Emphasis"
                    shape="Box"
                    className="margin-left-xsmall font-mono"
                  />
                ) : null}
              </TabsTrigger>
            </TabsList>

            <TabsContent
              value="preferences"
              className="tab-panel-enter outline-none focus:outline-none flex flex-col gap-medium"
            >

          {/* Appearance Mode */}
          <div className="flex flex-col gap-small">
            <span className="text-label-medium content-muted lowercase">appearance mode</span>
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

          {/* Categorized Color Presets */}
          <div className="flex flex-col gap-medium">
            <div className="flex items-center justify-between gap-small">
              <span className="text-label-medium content-muted lowercase">
                color presets
              </span>
              <Badge
                label={isCustom ? `custom (${customColor})` : activePreset.name}
                size="XSmall"
                variant={isCustom ? "Emphasis" : "Standard"}
                shape="Box"
                className="font-mono"
              />
            </div>

            {themeCategories.map((cat) => {
              const items = themePresets.filter((p) => p.category === cat.id);
              if (items.length === 0) return null;

              return (
                <div key={cat.id} className="flex flex-col gap-xsmall">
                  <span className="text-caption-small font-mono content-muted lowercase">
                    {cat.label}
                  </span>
                  <div className="flex flex-wrap gap-small">
                    {items.map((preset) => {
                      const isSelected = !isCustom && presetId === preset.id;
                      const dotColor = isDarkActive
                        ? preset.dark.swatch
                        : preset.light.swatch;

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
                              style={{ backgroundColor: dotColor }}
                            />
                          }
                          className="lowercase"
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Canvas Color */}
          <div className="bg-shift-100 padding-medium radius-medium flex items-center justify-between gap-medium lowercase">
            <div className="flex items-center gap-medium min-width-0">
              <span
                className="size-800 radius-circle shrink-0 flex items-center justify-center stroke-standard stroke-default"
                style={{
                  backgroundColor: customColor,
                  color: getAccessibleForeground(customColor),
                }}
              >
                {isCustom && <Icon name="icon-regular-check" size="Small" />}
              </span>
              <div className="flex flex-col min-width-0">
                <span className="text-label-medium content-emphasis text-truncate-end">
                  procedural canvas color
                </span>
                <span className="text-caption-small content-muted text-truncate-end">
                  {isCustom
                    ? `active: ${customColor}`
                    : "generate dark & light palette from any hex"}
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
              onCheckedChange={(checked) => {
                setSoundEnabled(checked);
                if (checked) playSound(switchSound, true);
              }}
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

          {/* Visual Overlays & Shortcuts */}
          <div className="bg-shift-100 padding-medium radius-medium flex flex-col gap-small lowercase">
            <Toggle
              size="Medium"
              placement="End"
              label="show halloween background"
              hint={
                isHalloweenTheme
                  ? "overlays roblox halloween artwork behind translucent cards"
                  : "requires the halloween preset under special"
              }
              isDisabled={!isHalloweenTheme}
              isChecked={isHalloweenTheme && showHalloweenBg}
              onCheckedChange={(checked) => {
                if (!isHalloweenTheme) return;
                setShowHalloweenBg(checked);
              }}
              className="width-full justify-between"
            />

            <Divider />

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
            </TabsContent>

            <TabsContent
              value="lab"
              className="tab-panel-enter outline-none focus:outline-none"
            >
              <LabView embedded />
            </TabsContent>
          </Tabs>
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
          {settingsTab === "preferences" ? (
            <Button
              variant="Standard"
              size="Medium"
              onClick={resetTheme}
              className="width-full lowercase"
            >
              reset default
            </Button>
          ) : pendingReboot ? (
            <Button
              variant="Standard"
              size="Medium"
              icon="icon-regular-arrow-rotate-right"
              onClick={triggerReboot}
              className="width-full lowercase"
            >
              refresh now
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
