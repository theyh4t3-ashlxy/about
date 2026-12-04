import React, { useState } from "react";
import {
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  List,
  ListItem,
  ListItemRadioAccessory,
  StatusBadge,
  TextInput,
} from "@rbx/foundation-ui";
import { useTheme, moodPresets } from "../context/ThemeContext";
import { avatarPresets } from "../data/avatars";

const MAX_MOOD_LEN = 40;

export function AvatarDialog() {
  const {
    avatarId,
    setAvatar,
    isAvatarDialogOpen,
    setIsAvatarDialogOpen,
    statusMood,
    setStatusMood,
    playSound,
  } = useTheme();

  const [customMoodInput, setCustomMoodInput] = useState("");
  const [moodError, setMoodError] = useState<string | undefined>(undefined);

  const handleCustomMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customMoodInput.trim().toLowerCase();
    if (!cleaned) {
      setMoodError("type a status first");
      return;
    }
    if (cleaned.length > MAX_MOOD_LEN) {
      setMoodError(`keep it under ${MAX_MOOD_LEN} characters`);
      return;
    }
    setMoodError(undefined);
    setStatusMood(cleaned);
    playSound("pop");
    setCustomMoodInput("");
  };

  return (
    <Dialog
      size="Medium"
      isModal={true}
      hasCloseAffordance={true}
      closeLabel="close avatar switcher"
      open={isAvatarDialogOpen}
      onOpenChange={setIsAvatarDialogOpen}
    >
      <DialogContent className="max-width-[620px] bg-surface-100 clip shadow-transient-high">
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-large font-sans lowercase max-height-[75vh] overflow-y-auto">
          <div className="flex flex-col gap-xxsmall padding-right-[42px]">
            <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
              persona & status mood
            </DialogTitle>
            <p className="text-body-small content-muted margin-none">
              select your active avatar and runtime status line.
            </p>
          </div>

          {/* Preset Avatars via Foundation List & ListItem */}
          <div className="flex flex-col gap-small">
            <span className="text-label-medium content-muted lowercase">
              which ashley do you want?
            </span>
            <List className="bg-surface-0 stroke-standard stroke-default radius-medium clip">
              {avatarPresets.map((preset, idx) => {
                const isSelected = avatarId === preset.id;
                return (
                  <ListItem
                    key={preset.id}
                    isContained={true}
                    size="Medium"
                    divider={idx < avatarPresets.length - 1 ? "Inset" : "None"}
                    leading={
                      <Avatar
                        src={preset.src}
                        initials={preset.initials || "AS"}
                        size="Medium"
                        hasBorder={isSelected}
                        alt={preset.name}
                      />
                    }
                    title={preset.name}
                    metadata={preset.subtitle}
                    trailing={<ListItemRadioAccessory isSelected={isSelected} />}
                    onSelect={() => setAvatar(preset.id)}
                  />
                );
              })}
            </List>
          </div>

          {/* Status Mood Switcher */}
          <div className="flex flex-col gap-small">
            <div className="flex items-center justify-between gap-small">
              <span className="text-label-medium content-muted lowercase">
                active status line
              </span>
              <StatusBadge
                label={statusMood}
                size="Small"
                variant="Success"
                shape="Box"
                className="font-mono max-width-[240px]"
              />
            </div>

            <div className="flex flex-wrap gap-xsmall">
              {moodPresets.map((mood) => {
                const isSelected = statusMood.toLowerCase() === mood.toLowerCase();
                return (
                  <Chip
                    key={mood}
                    size="Small"
                    variant="Standard"
                    text={mood}
                    isChecked={isSelected}
                    onCheckedChange={() => {
                      setMoodError(undefined);
                      setStatusMood(mood);
                      playSound("pop");
                    }}
                    className="lowercase"
                  />
                );
              })}
            </div>

            <form onSubmit={handleCustomMoodSubmit} className="flex items-start gap-small margin-top-xxsmall">
              <TextInput
                size="Small"
                value={customMoodInput}
                maxLength={MAX_MOOD_LEN + 10}
                onChange={(e) => {
                  setCustomMoodInput(e.target.value);
                  if (moodError) setMoodError(undefined);
                }}
                hasError={!!moodError}
                error={moodError}
                placeholder="type custom status..."
                aria-label="custom status mood"
                className="grow-1"
              />
              <Button
                variant="Standard"
                size="Small"
                type="submit"
                className="shrink-0 lowercase"
              >
                set
              </Button>
            </form>
          </div>
        </DialogBody>

        <Divider />

        <DialogFooter className="padding-x-xlarge padding-y-medium width-full flex flex-col gap-small bg-surface-100">
          <Button
            variant="Emphasis"
            size="Medium"
            onClick={() => {
              playSound("pop");
              setIsAvatarDialogOpen(false);
            }}
            className="width-full lowercase"
          >
            done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
