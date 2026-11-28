import React, { useState, useEffect } from "react";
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
  TextInput,
  Tooltip,
  TooltipTrigger,
} from "@rbx/foundation-ui";
import { useTheme } from "../context/ThemeContext";
import { customColorSwatches } from "../data/themes";

const HEX_PATTERN = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

export function CustomColorDialog() {
  const {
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

  const isValidHex = HEX_PATTERN.test(hexInput.trim());

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    if (HEX_PATTERN.test(val.trim())) {
      setCustomColor(val.trim());
    }
  };

  const handleColorPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    setCustomColor(val);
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
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-large font-builder lowercase">
          <div className="flex flex-col gap-xsmall padding-right-[42px]">
            <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
              canvas color generator
            </DialogTitle>
            <p className="text-body-medium content-sub lowercase">
              procedural surface engine · shifts entire website
            </p>
          </div>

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
                style={{ backgroundColor: customColor }}
                title="open native color wheel"
              >
                <input
                  type="color"
                  value={customColor}
                  onChange={handleColorPickerChange}
                  className="absolute inset-[0] opacity-0 cursor-pointer width-full height-full"
                />
              </label>
            }
            trailingIconNode={<Badge label="hex" size="XSmall" variant="Standard" />}
          />

          {/* Quick Swatches */}
          <div className="flex flex-col gap-small">
            <span className="text-label-medium content-sub lowercase">preset swatches</span>
            <div className="flex items-center flex-wrap gap-small">
              {customColorSwatches.map((swatch) => {
                const isSelected = customColor.toLowerCase() === swatch.color.toLowerCase();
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
                        style={{ backgroundColor: swatch.color }}
                      >
                        {isSelected && (
                          <Icon
                            name="icon-regular-check"
                            size="Small"
                            className="content-inverse-emphasis relative z-10 drop-shadow-md"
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
            <span className="text-label-medium content-sub lowercase">live generated palette</span>

            <div className="grid grid-cols-4 gap-small padding-top-xxsmall">
              <div className="flex flex-col items-center gap-small">
                <div className="width-full height-800 radius-small stroke-standard stroke-default bg-surface-0 shadow-sm" />
                <span className="text-caption-small content-muted lowercase">canvas</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div className="width-full height-800 radius-small stroke-standard stroke-default bg-surface-100 shadow-sm" />
                <span className="text-caption-small content-muted lowercase">cards</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div className="width-full height-800 radius-small stroke-standard stroke-default bg-surface-200 shadow-sm" />
                <span className="text-caption-small content-muted lowercase">elevated</span>
              </div>
              <div className="flex flex-col items-center gap-small">
                <div
                  className="width-full height-800 radius-small stroke-standard stroke-default shadow-sm"
                  style={{ backgroundColor: customColor }}
                />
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
            onClick={() => {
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
