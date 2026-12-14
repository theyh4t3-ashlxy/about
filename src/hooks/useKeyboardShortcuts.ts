import { useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

export function useKeyboardShortcuts() {
  const {
    setActiveTab,
    setIsSettingsOpen,
    isSettingsOpen,
    settingsTab,
    openSettings,
    setIsAvatarDialogOpen,
    isAvatarDialogOpen,
    setIsCustomColorOpen,
    isCustomColorOpen,
    setIsShortcutsOpen,
    isShortcutsOpen,
    soundEnabled,
    setSoundEnabled,
    playSound,
  } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;

      // Ignore if typing in an input, textarea, select, or contentEditable
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      // Skip global navigation keys if a non-global modal (like project details) is open
      const hasAnyDomDialog = Boolean(
        document.querySelector('.foundation-web-dialog-content[data-state="open"]')
      );
      const hasGlobalDialog =
        isSettingsOpen || isAvatarDialogOpen || isCustomColorOpen || isShortcutsOpen;

      if (hasAnyDomDialog && !hasGlobalDialog) {
        return;
      }

      switch (e.key) {
        case "1":
          if (hasGlobalDialog) return;
          e.preventDefault();
          setActiveTab("telemetry");
          break;
        case "2":
          if (hasGlobalDialog) return;
          e.preventDefault();
          setActiveTab("projects");
          break;
        case "3":
          if (hasGlobalDialog) return;
          e.preventDefault();
          setActiveTab("media");
          break;
        case "4":
          if (hasGlobalDialog) return;
          e.preventDefault();
          setActiveTab("bugs");
          break;
        case "5":
          if (hasGlobalDialog) return;
          e.preventDefault();
          setActiveTab("obscure");
          break;
        case "l":
        case "L":
          e.preventDefault();
          playSound("thock");
          if (isSettingsOpen && settingsTab === "lab") {
            setIsSettingsOpen(false);
          } else {
            openSettings("lab");
          }
          break;
        case "s":
        case "S":
          e.preventDefault();
          playSound("thock");
          if (isSettingsOpen) {
            setIsSettingsOpen(false);
          } else {
            openSettings("preferences");
          }
          break;
        case "a":
        case "A":
          e.preventDefault();
          playSound("thock");
          setIsAvatarDialogOpen(!isAvatarDialogOpen);
          break;
        case "c":
        case "C":
          e.preventDefault();
          playSound("thock");
          setIsCustomColorOpen(!isCustomColorOpen);
          break;
        case "?":
          e.preventDefault();
          playSound("thock");
          setIsShortcutsOpen(!isShortcutsOpen);
          break;
        case "m":
        case "M": {
          e.preventDefault();
          const next = !soundEnabled;
          setSoundEnabled(next);
          playSound("clicky", next);
          break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    setActiveTab,
    setIsSettingsOpen,
    isSettingsOpen,
    settingsTab,
    openSettings,
    setIsAvatarDialogOpen,
    isAvatarDialogOpen,
    setIsCustomColorOpen,
    isCustomColorOpen,
    setIsShortcutsOpen,
    isShortcutsOpen,
    soundEnabled,
    setSoundEnabled,
    playSound,
  ]);
}
