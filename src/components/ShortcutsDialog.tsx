import React from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  Icon,
  List,
  ListItem,
} from "@rbx/foundation-ui";
import { useTheme } from "../context/ThemeContext";

const shortcutList = [
  { key: "1", description: "system & hardware telemetry" },
  { key: "2", description: "projects & repositories" },
  { key: "3", description: "desktop captures & media" },
  { key: "4", description: "issues (live github)" },
  { key: "5", description: "issues that are possibly known" },
  { key: "s", description: "appearance & sound settings" },
  { key: "l", description: "customization lab & boot staging" },
  { key: "a", description: "persona & mood switcher" },
  { key: "c", description: "canvas color generator" },
  { key: "m", description: "toggle mechanical switch audio" },
  { key: "?", description: "keyboard shortcuts help" },
];

export function ShortcutsDialog() {
  const { isShortcutsOpen, setIsShortcutsOpen, playSound } = useTheme();

  return (
    <Dialog
      size="Medium"
      isModal={true}
      hasCloseAffordance={true}
      closeLabel="close shortcuts"
      open={isShortcutsOpen}
      onOpenChange={setIsShortcutsOpen}
    >
      <DialogContent className="max-width-[576px] bg-surface-100 clip shadow-transient-high">
        <DialogBody className="padding-xlarge text-body-medium flex flex-col gap-large font-sans lowercase max-height-[75vh] overflow-y-auto">
          <div className="flex flex-col gap-xxsmall padding-right-[42px]">
            <div className="flex items-center gap-small">
              <Icon name="icon-regular-keyboard" size="Medium" className="content-emphasis" />
              <DialogTitle className="text-heading-small margin-none content-emphasis lowercase font-extended">
                terminal shortcuts
              </DialogTitle>
            </div>
            <p className="text-body-small content-muted margin-none">
              instant keyboard navigation across tabs and modals.
            </p>
          </div>

          <List className="bg-surface-0 stroke-standard stroke-default radius-medium clip">
            {shortcutList.map((item, idx) => (
              <ListItem
                key={item.key}
                isContained={true}
                size="Small"
                isTitleBold={false}
                divider={idx < shortcutList.length - 1 ? "Inset" : "None"}
                title={item.description}
                trailing={
                  <kbd className="font-mono text-label-small font-bold content-emphasis bg-surface-200 stroke-standard stroke-default radius-xsmall padding-x-small padding-y-none shadow-sm">
                    {item.key}
                  </kbd>
                }
              />
            ))}
          </List>
        </DialogBody>

        <Divider />

        <DialogFooter className="padding-x-xlarge padding-y-medium width-full flex flex-col gap-small bg-surface-100">
          <Button
            variant="Emphasis"
            size="Medium"
            onClick={() => {
              playSound("pop");
              setIsShortcutsOpen(false);
            }}
            className="width-full lowercase"
          >
            got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
