import React, { useState, useEffect, useMemo } from "react";
import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  Icon,
  SegmentedControl,
  TextInput,
  Tooltip,
  TooltipTrigger,
} from "@rbx/foundation-ui";
import { ThemeMode, useTheme } from "../context/ThemeContext";
import { customColorSwatches } from "../data/themes";
import {
  generateProceduralPalette,
  getAccessibleForeground,
  normalizeHex,
} from "../utils/color";

export function CustomColorDialog() {
  const {
    mode,
    setMode,
    isDarkActive,
    customColor,
    setCustomColor,
    isCustomColorOpen,
    setIsCustomColorOpen,
    setIsSettingsOpen,
    playSound,
  } = useTheme();

  const [hexInput, setHexInput] = useState(customColor);

  useEffect(() => {
    setHexInput(customColor);
  }, [customColor]);

  const normalizedInput = normalizeHex(hexInput);
  const isValidHex = normalizedInput !== null;
  const normalizedCurrent = normalizeHex(customColor) || "#00e5ff";

  const previewPalette = useMemo(
    () => generateProceduralPalette(normalizedInput || normalizedCurrent, isDarkActive),
    [normalizedInput, normalizedCurrent, isDarkActive]
  );

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    const norm = normalizeHex(val);
    if (norm) {
      setCustomColor(norm);
    }
  };

  const handleColorPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = normalizeHex(e.target.value) || "#00e5ff";
    setHexInput(val);
    setCustomColor(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedInput) return;
    setHexInput(normalizedInput);
    setCustomColor(normalizedInput);
    playSound("pop");
    setIsCustomColorOpen(false);
  };

  const handleBackToSettings = () => {
    playSound("pop");
    setIsCustomColorOpen(false);
    setIsSettingsOpen(true);
  };

  return (
    <Dialog
      size="Medium"
      isModal={true}
      hasCloseAffordance={true}
      closeLabel="close color generator"
      open={isCustomColorOpen}
      onOpenChange={setIsCustomColorOpen}
    >
      <DialogContent className="relative radius-large bg-surface-100 stroke-muted stroke-standard shadow-transient-high clip">
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-large font-sans lowercase max-height-[78vh] overflow-y-auto">
          <div className="flex flex-col gap-xsmall padding-right-[42px]">
            <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
              canvas color generator
            </DialogTitle>
            <p className="text-body-medium content-muted lowercase margin-none">
              procedural surface engine · adapts to both dark and light mode
            </p>
          </div>

          <SegmentedControl
            size="Small"
            fillStyle="Filled"
            fillBehaviour="Fill"
            value={mode}
            onValueChange={(value) => setMode(value as ThemeMode)}
            items={[
              { value: "auto", label: "auto" },
              { value: "light", label: "light" },
              { value: "dark", label: "dark" },
            ]}
            aria-label="preview mode"
          />

          <form onSubmit={handleSubmit}>
            <TextInput
              size="Medium"
              label="pick or enter hex code"
              value={hexInput}
              onChange={handleHexChange}
              placeholder="#00e5ff"
              hasError={hexInput.length > 0 && !isValidHex}
              error={
                hexInput.length > 0 && !isValidHex
                  ? "enter a 3 or 6 digit hex color like #00e5ff"
                  : undefined
              }
              leadingIconNode={
                <label
                  className="relative size-600 radius-circle overflow-hidden cursor-pointer shrink-0 stroke-standard stroke-default shadow-sm"
                  style={{ backgroundColor: normalizedCurrent }}
                  title="open native color wheel"
                >
                  <input
                    type="color"
                    value={normalizedCurrent}
                    onChange={handleColorPickerChange}
                    className="absolute inset-[0] opacity-0 cursor-pointer width-full height-full"
                    aria-label="color wheel picker"
                  />
                </label>
              }
              trailingIconNode={<Badge label="hex" size="XSmall" variant="Standard" className="font-mono" />}
            />
          </form>

          {/* Quick Swatches */}
          <div className="flex flex-col gap-small">
            <span className="text-label-medium content-muted lowercase">preset swatches</span>
            <div className="flex items-center flex-wrap gap-small">
              {customColorSwatches.map((swatch) => {
                const isSelected = normalizedCurrent.toLowerCase() === swatch.color.toLowerCase();
                const iconInk = getAccessibleForeground(swatch.color);

                return (
                  <Tooltip key={swatch.color} position="top-center" title={swatch.name}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          playSound("pop");
                          setHexInput(swatch.color);
                          setCustomColor(swatch.color);
                        }}
                        data-state={isSelected ? "checked" : "unchecked"}
                        aria-label={`select ${swatch.name} swatch`}
                        className="relative clip focus-visible:outline-focus flex items-center justify-center size-800 radius-circle bg-none data-[state=checked]:stroke-[3px] data-[state=checked]:stroke-system-contrast data-[state=unchecked]:stroke-standard data-[state=unchecked]:stroke-default cursor-pointer motion-safe:transition-transform duration-200 ease-standard-out hover:scale-105 active:scale-95"
                        style={{ backgroundColor: swatch.color, color: iconInk }}
                      >
                        {isSelected && (
                          <Icon
                            name="icon-regular-check"
                            size="Small"
                            className="relative z-10"
                          />
                        )}
                      </button>
                    </TooltipTrigger>
                  </Tooltip>
                );
              })}
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="bg-shift-100 padding-medium radius-medium flex flex-col gap-small">
            <div className="flex items-center justify-between gap-small">
              <span className="text-label-medium content-muted lowercase">
                live {isDarkActive ? "dark" : "light"} palette
              </span>
              <span className="text-caption-small font-mono content-muted">
                {previewPalette.accent}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-small padding-top-xxsmall">
              <div className="flex flex-col items-center gap-small">
                <div
                  className="width-full height-800 radius-small stroke-standard stroke-default shadow-sm"
                  style={{ backgroundColor: previewPalette.surface0 }}
                />
                <span className="text-caption-small content-muted lowercase">canvas</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div
                  className="width-full height-800 radius-small stroke-standard stroke-default shadow-sm"
                  style={{ backgroundColor: previewPalette.surface100 }}
                />
                <span className="text-caption-small content-muted lowercase">cards</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div
                  className="width-full height-800 radius-small stroke-standard stroke-default shadow-sm"
                  style={{ backgroundColor: previewPalette.surface200 }}
                />
                <span className="text-caption-small content-muted lowercase">elevated</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div
                  className="width-full height-800 radius-small stroke-standard stroke-default shadow-sm flex items-center justify-center font-mono text-caption-small font-bold"
                  style={{
                    backgroundColor: previewPalette.accent,
                    color: previewPalette.accentForeground,
                  }}
                >
                  aa
                </div>
                <span className="text-caption-small content-muted lowercase">accent</span>
              </div>
            </div>
          </div>
        </DialogBody>

        <Divider />

        <DialogFooter className="padding-x-xlarge padding-y-medium width-full flex flex-col gap-small lowercase bg-surface-100">
          <Button
            variant="Emphasis"
            size="Medium"
            isDisabled={!isValidHex}
            onClick={() => {
              if (!normalizedInput) return;
              setHexInput(normalizedInput);
              setCustomColor(normalizedInput);
              playSound("pop");
              setIsCustomColorOpen(false);
            }}
            className="width-full lowercase"
          >
            apply & close
          </Button>
          <Button
            variant="Standard"
            size="Medium"
            icon="icon-regular-gear"
            onClick={handleBackToSettings}
            className="width-full lowercase"
          >
            settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
