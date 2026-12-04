import React, { useState, useEffect, useMemo } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Divider,
  Icon,
  OptionSelector,
  SegmentedControl,
  Slider,
  StatusBadge,
  SystemBanner,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TextArea,
  Toggle,
} from "@rbx/foundation-ui";
import {
  CustomizationSnapshot,
  DEFAULT_SNAPSHOT,
  InterfaceFont,
  isValidInterfaceFont,
  isValidTab,
  sanitizeSnapshot,
  TabId,
  ThemeMode,
  useTheme,
} from "../context/ThemeContext";
import { themePresets } from "../data/themes";
import { normalizeHex } from "../utils/color";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";

type LabApplyMode = "live" | "boot" | "preview";

const APPLY_MODES: { id: LabApplyMode; label: string; description: string }[] = [
  {
    id: "live",
    label: "apply live",
    description: "writes directly to localStorage immediately",
  },
  {
    id: "boot",
    label: "stage for reboot",
    description: "queues changes in localStorage until page refresh",
  },
  {
    id: "preview",
    label: "volatile preview",
    description: "applies in memory only · reverts on refresh",
  },
];

const STARTUP_TAB_ITEMS: { value: TabId; label: string }[] = [
  { value: "telemetry", label: "system" },
  { value: "projects", label: "projects" },
  { value: "media", label: "captures" },
  { value: "bugs", label: "issues" },
];

const FONT_ITEMS: { value: InterfaceFont; label: string }[] = [
  { value: "sans", label: "builder sans" },
  { value: "extended", label: "builder extended" },
  { value: "mono", label: "builder mono" },
];

function computeDiffLabels(
  a: CustomizationSnapshot,
  b: CustomizationSnapshot
): string[] {
  const diffs: string[] = [];
  if (a.mode !== b.mode) diffs.push(`mode: ${b.mode}`);
  if (a.isCustom !== b.isCustom || a.presetId !== b.presetId || a.customColor !== b.customColor) {
    diffs.push(b.isCustom ? `custom: ${b.customColor}` : `preset: ${b.presetId}`);
  }
  if (a.interfaceFont !== b.interfaceFont) diffs.push(`font: ${b.interfaceFont}`);
  if (a.textScale !== b.textScale) diffs.push(`scale: ${Math.round(b.textScale * 100)}%`);
  if (a.strokeWeight !== b.strokeWeight) diffs.push(`stroke: ${b.strokeWeight}x`);
  if (a.startupTab !== b.startupTab) diffs.push(`boot tab: ${b.startupTab}`);
  if (a.showHalloweenBg !== b.showHalloweenBg) {
    diffs.push(`halloween bg: ${b.showHalloweenBg ? "on" : "off"}`);
  }
  if (a.isScanlinesEnabled !== b.isScanlinesEnabled) {
    diffs.push(`scanlines: ${b.isScanlinesEnabled ? "on" : "off"}`);
  }
  if (a.reduceMotion !== b.reduceMotion) {
    diffs.push(`reduced motion: ${b.reduceMotion ? "on" : "off"}`);
  }
  return diffs;
}

function validateImportedJson(rawText: string): {
  snapshot?: CustomizationSnapshot;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { error: "invalid json syntax" };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: "snapshot must be a json object" };
  }

  const obj = parsed as Record<string, unknown>;
  if (
    obj.mode !== undefined &&
    obj.mode !== "auto" &&
    obj.mode !== "light" &&
    obj.mode !== "dark"
  ) {
    return { error: 'mode must be "auto", "light", or "dark"' };
  }
  if (
    obj.presetId !== undefined &&
    (typeof obj.presetId !== "string" || !themePresets.some((p) => p.id === obj.presetId))
  ) {
    return { error: "unknown presetId in json" };
  }
  if (
    obj.customColor !== undefined &&
    (typeof obj.customColor !== "string" || !normalizeHex(obj.customColor))
  ) {
    return { error: "customColor must be a valid 3 or 6 digit hex color" };
  }
  if (obj.startupTab !== undefined && !isValidTab(obj.startupTab)) {
    return { error: "invalid startupTab value" };
  }
  if (obj.interfaceFont !== undefined && !isValidInterfaceFont(obj.interfaceFont)) {
    return { error: 'interfaceFont must be "sans", "extended", or "mono"' };
  }
  if (
    obj.textScale !== undefined &&
    (typeof obj.textScale !== "number" ||
      !Number.isFinite(obj.textScale) ||
      obj.textScale < 0.85 ||
      obj.textScale > 1.15)
  ) {
    return { error: "textScale must be between 0.85 and 1.15" };
  }
  if (obj.strokeWeight !== undefined && obj.strokeWeight !== 1 && obj.strokeWeight !== 1.5) {
    return { error: "strokeWeight must be 1 or 1.5" };
  }
  if (
    obj.showHalloweenBg === true &&
    (obj.isCustom === true || obj.presetId !== "halloween")
  ) {
    return { error: 'showHalloweenBg requires presetId "halloween" with isCustom false' };
  }

  return {
    snapshot: sanitizeSnapshot(obj as Partial<CustomizationSnapshot>, DEFAULT_SNAPSHOT),
  };
}

export function LabView({ embedded = false }: { embedded?: boolean }) {
  const {
    currentSnapshot,
    pendingReboot,
    stageForReboot,
    discardPendingReboot,
    triggerReboot,
    isVolatilePreview,
    previewTemporarily,
    commitVolatilePreview,
    revertVolatilePreview,
    applyFullSnapshot,
    resetAllCustomization,
    bootMeta,
    isDarkActive,
    activePreset,
    playSound,
  } = useTheme();

  const [applyMode, setApplyMode] = useState<LabApplyMode>(
    pendingReboot ? "boot" : isVolatilePreview ? "preview" : "live"
  );
  const [importText, setImportText] = useState(() =>
    JSON.stringify(currentSnapshot, null, 2)
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [tokenRows, setTokenRows] = useState<{ token: string; value: string }[]>([]);
  const { copiedId, failedId, copy } = useCopyToClipboard();

  const targetSnapshot: CustomizationSnapshot =
    applyMode === "boot" && pendingReboot ? pendingReboot : currentSnapshot;

  const isHalloweenTarget = !targetSnapshot.isCustom && targetSnapshot.presetId === "halloween";

  const stagedDiffs = useMemo(
    () => (pendingReboot ? computeDiffLabels(currentSnapshot, pendingReboot) : []),
    [currentSnapshot, pendingReboot]
  );

  // Sync live computed CSS tokens into inspector table
  useEffect(() => {
    if (typeof window === "undefined") return;
    const cs = getComputedStyle(document.documentElement);
    const tokens = [
      "--color-surface-0",
      "--color-surface-100",
      "--color-surface-200",
      "--color-system-emphasis",
      "--color-content-emphasis",
      "--accent-text-color",
      "--config-text-scale",
      "--config-ui-stroke-base",
      "--app-base-font",
    ];
    setTokenRows(
      tokens.map((t) => ({
        token: t,
        value: cs.getPropertyValue(t).trim() || "unset",
      }))
    );
  }, [currentSnapshot, isDarkActive]);

  const applyPatch = (patch: Partial<CustomizationSnapshot>) => {
    if (applyMode === "boot") {
      stageForReboot(patch);
    } else if (applyMode === "preview") {
      previewTemporarily(patch);
    } else {
      applyFullSnapshot({ ...currentSnapshot, ...patch }, true);
      playSound("pop");
    }
  };

  const handleLoadCurrentIntoEditor = () => {
    playSound("pop");
    setImportError(null);
    setImportStatus(null);
    setImportText(JSON.stringify(targetSnapshot, null, 2));
  };

  const handleImportJson = (asReboot: boolean) => {
    const res = validateImportedJson(importText);
    if (!res.snapshot) {
      setImportError(res.error || "invalid snapshot");
      setImportStatus(null);
      return;
    }
    setImportError(null);
    if (asReboot) {
      stageForReboot(res.snapshot);
      setApplyMode("boot");
      setImportStatus("snapshot staged for next reboot (refresh)");
    } else {
      applyFullSnapshot(res.snapshot, true);
      setImportStatus("snapshot applied live");
      playSound("thock");
    }
  };

  return (
    <div className="flex flex-col gap-medium lowercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small">
        {embedded ? (
          <p className="text-body-small content-muted margin-none">
            live foundation token workbench · staged reboot persistence via localStorage
          </p>
        ) : (
          <div>
            <h2 className="text-heading-small font-extended content-emphasis margin-none">
              customization lab
            </h2>
            <p className="text-body-medium content-muted margin-none">
              live foundation token workbench · staged reboot persistence via localStorage
            </p>
          </div>
        )}

        <div className="flex items-center gap-xsmall">
          <StatusBadge
            label={`boot #${bootMeta.bootCount}`}
            size="Small"
            variant="Standard"
            shape="Box"
            className="font-mono"
          />
          {bootMeta.lastRebootAppliedAt && (
            <Badge
              label={`last reboot ${bootMeta.lastRebootAppliedAt}`}
              size="Small"
              variant="Neutral"
              shape="Box"
              className="font-mono"
            />
          )}
        </div>
      </div>

      {/* Pending Reboot Banner */}
      {pendingReboot && (
        <SystemBanner
          severity="Warning"
          variant="Emphasis"
          title="reboot required"
          description={
            stagedDiffs.length > 0
              ? `pending in localStorage (${stagedDiffs.join(" · ")}) — refresh page to activate.`
              : "staged customization waiting in localStorage — refresh page to activate."
          }
          actions={
            <div className="flex items-center gap-xsmall">
              <Button
                size="Small"
                variant="Standard"
                onClick={triggerReboot}
                icon="icon-regular-arrow-rotate-right"
                className="lowercase"
              >
                refresh now
              </Button>
              <Button
                size="Small"
                variant="Utility"
                onClick={discardPendingReboot}
                className="lowercase"
              >
                discard
              </Button>
            </div>
          }
        />
      )}

      {/* Volatile Preview Banner */}
      {isVolatilePreview && (
        <Alert
          variant="Feedback"
          severity="Info"
          hasCloseAffordance={false}
          primaryActionLabel="commit to disk"
          onPrimaryAction={commitVolatilePreview}
          secondaryActionLabel="revert"
          onSecondaryAction={revertVolatilePreview}
        >
          volatile preview is active. refreshing the page will restore your saved configuration.
        </Alert>
      )}

      {/* Apply Mode Selector */}
      <Card variant="Standard" density="Default" className="bg-surface-100">
        <div className="flex flex-col gap-medium">
          <div className="flex items-center justify-between gap-small flex-wrap">
            <div className="flex flex-col gap-xxsmall">
              <span className="text-title-small font-extended content-emphasis">
                write pipeline
              </span>
              <span className="text-caption-large content-muted">
                choose whether changes apply immediately, wait for a refresh reboot, or preview temporarily
              </span>
            </div>
            <Badge
              label={
                applyMode === "boot"
                  ? "staging to reboot queue"
                  : applyMode === "preview"
                  ? "memory only"
                  : "persisting live"
              }
              size="Small"
              variant={
                applyMode === "boot"
                  ? "Warning"
                  : applyMode === "preview"
                  ? "Emphasis"
                  : "Success"
              }
              shape="Box"
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-medium">
            {APPLY_MODES.map((m) => (
              <OptionSelector
                key={m.id}
                layout="Vertical"
                size="Small"
                type="Radio"
                label={m.label}
                description={m.description}
                isSelected={applyMode === m.id}
                onSelect={() => {
                  playSound("pop");
                  setApplyMode(m.id);
                }}
              />
            ))}
          </div>
        </div>
      </Card>

      {/* Typography, Scale & Stroke Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-large">
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col gap-medium">
            <div className="flex items-center justify-between gap-small">
              <span className="text-title-small font-extended content-emphasis">
                typography & scale
              </span>
              <Badge
                label={`${Math.round(targetSnapshot.textScale * 100)}%`}
                size="Small"
                variant="Standard"
                shape="Box"
                className="font-mono"
              />
            </div>

            <div className="flex flex-col gap-xsmall">
              <span className="text-label-medium content-muted">interface font</span>
              <SegmentedControl
                size="Small"
                fillStyle="Filled"
                fillBehaviour="Fill"
                value={targetSnapshot.interfaceFont}
                onValueChange={(val) =>
                  applyPatch({ interfaceFont: val as InterfaceFont })
                }
                items={FONT_ITEMS}
                aria-label="interface font family"
              />
            </div>

            <div className="flex flex-col gap-xsmall">
              <div className="flex items-center justify-between font-mono text-caption-small content-muted">
                <span>text scale</span>
                <span className="content-emphasis font-bold">
                  {targetSnapshot.textScale.toFixed(2)}x
                </span>
              </div>
              <Slider
                size="Medium"
                min={0.85}
                max={1.15}
                step={0.05}
                value={[targetSnapshot.textScale]}
                onValueChange={([val]) => applyPatch({ textScale: val })}
                thumbAriaNames={["text scale"]}
              />
            </div>

            <div className="flex flex-col gap-xsmall">
              <span className="text-label-medium content-muted">border stroke base</span>
              <SegmentedControl
                size="Small"
                fillStyle="Filled"
                fillBehaviour="Fill"
                value={String(targetSnapshot.strokeWeight)}
                onValueChange={(val) =>
                  applyPatch({ strokeWeight: val === "1.5" ? 1.5 : 1 })
                }
                items={[
                  { value: "1", label: "1x standard" },
                  { value: "1.5", label: "1.5x bold" },
                ]}
                aria-label="border stroke weight"
              />
            </div>
          </div>
        </Card>

        {/* Startup & Visual Toggles */}
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col gap-medium">
            <span className="text-title-small font-extended content-emphasis">
              boot & environment
            </span>

            <div className="flex flex-col gap-xsmall">
              <span className="text-label-medium content-muted">
                startup tab on page load
              </span>
              <SegmentedControl
                size="Small"
                fillStyle="Filled"
                fillBehaviour="Fill"
                value={targetSnapshot.startupTab}
                onValueChange={(val) => applyPatch({ startupTab: val as TabId })}
                items={STARTUP_TAB_ITEMS}
                aria-label="startup tab"
              />
            </div>

            <div className="flex flex-col gap-xsmall">
              <span className="text-label-medium content-muted">appearance mode</span>
              <SegmentedControl
                size="Small"
                fillStyle="Filled"
                fillBehaviour="Fill"
                value={targetSnapshot.mode}
                onValueChange={(val) => applyPatch({ mode: val as ThemeMode })}
                items={[
                  { value: "auto", label: "auto" },
                  { value: "light", label: "light" },
                  { value: "dark", label: "dark" },
                ]}
                aria-label="lab appearance mode"
              />
            </div>

            <div className="flex flex-col gap-xsmall">
              <span className="text-label-medium content-muted">color theme</span>
              <select
                value={targetSnapshot.isCustom ? "__custom__" : targetSnapshot.presetId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__custom__") return;
                  applyPatch({ presetId: val, isCustom: false });
                }}
                aria-label="lab color theme"
                className="width-full bg-surface-200 stroke-standard stroke-default radius-small padding-x-small padding-y-xsmall text-body-small content-emphasis font-sans lowercase outline-none focus-visible:outline-focus"
              >
                {targetSnapshot.isCustom && (
                  <option value="__custom__">custom ({targetSnapshot.customColor})</option>
                )}
                {themePresets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <Divider />

            <Toggle
              size="Small"
              placement="End"
              label="halloween background"
              hint={
                isHalloweenTarget
                  ? "render roblox halloween artwork behind cards"
                  : "requires the halloween theme"
              }
              isDisabled={!isHalloweenTarget}
              isChecked={isHalloweenTarget && targetSnapshot.showHalloweenBg}
              onCheckedChange={(checked) => {
                if (!isHalloweenTarget) return;
                applyPatch({ showHalloweenBg: checked });
              }}
              className="width-full justify-between"
            />

            <Toggle
              size="Small"
              placement="End"
              label="crt scanlines"
              hint="retro terminal scanline overlay"
              isChecked={targetSnapshot.isScanlinesEnabled}
              onCheckedChange={(checked) => applyPatch({ isScanlinesEnabled: checked })}
              className="width-full justify-between"
            />

            <Toggle
              size="Small"
              placement="End"
              label="force reduced motion"
              hint="disables dialog and tab transitions"
              isChecked={targetSnapshot.reduceMotion}
              onCheckedChange={(checked) => applyPatch({ reduceMotion: checked })}
              className="width-full justify-between"
            />
          </div>
        </Card>
      </div>

      {/* Live Token Inspector */}
      <Card variant="Standard" density="Default" className="bg-surface-100">
        <div className="flex flex-col gap-medium">
          <div className="flex items-center justify-between gap-small flex-wrap">
            <div className="flex flex-col gap-xxsmall">
              <span className="text-title-small font-extended content-emphasis">
                active foundation tokens
              </span>
              <span className="text-caption-large content-muted">
                resolved live values on documentElement ({currentSnapshot.isCustom ? `custom ${currentSnapshot.customColor}` : activePreset.name})
              </span>
            </div>
            <Badge
              label={isDarkActive ? "dark-theme" : "light-theme"}
              size="Small"
              variant="Standard"
              shape="Box"
              className="font-mono"
            />
          </div>

          <Table size="Small" variant="Framed">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>css token</TableHeaderCell>
                <TableHeaderCell>resolved value</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tokenRows.map((row) => (
                <TableRow key={row.token}>
                  <TableCell>
                    <span className="font-mono text-caption-large content-emphasis">
                      {row.token}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-caption-large content-muted [overflow-wrap:anywhere]">
                      {row.value}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Config Snapshot Export / Import & Factory Reset */}
      <Card variant="Standard" density="Default" className="bg-surface-100">
        <div className="flex flex-col gap-medium">
          <div className="flex items-center justify-between gap-small flex-wrap">
            <div className="flex flex-col gap-xxsmall">
              <span className="text-title-small font-extended content-emphasis">
                config snapshot (json)
              </span>
              <span className="text-caption-large content-muted">
                export, edit, or import a validated customization profile
              </span>
            </div>

            <div className="flex items-center gap-xsmall flex-wrap">
              <Button
                variant="Standard"
                size="Small"
                icon="icon-regular-arrow-rotate-right"
                onClick={handleLoadCurrentIntoEditor}
                className="lowercase"
              >
                sync current
              </Button>
              <Button
                variant="Standard"
                size="Small"
                icon={
                  copiedId === "lab-json"
                    ? "icon-regular-check"
                    : "icon-regular-two-stacked-squares"
                }
                onClick={() => {
                  playSound("pop");
                  void copy(JSON.stringify(targetSnapshot, null, 2), "lab-json");
                }}
                className="lowercase"
              >
                {copiedId === "lab-json"
                  ? "copied"
                  : failedId === "lab-json"
                  ? "failed"
                  : "copy json"}
              </Button>
            </div>
          </div>

          <TextArea
            size="Small"
            label="profile json"
            rows={8}
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value);
              if (importError) setImportError(null);
              if (importStatus) setImportStatus(null);
            }}
            hasError={!!importError}
            helperText={importError || importStatus || "paste json config and apply live or stage for reboot"}
            textareaClassName="font-mono"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small">
            <div className="flex items-center gap-xsmall flex-wrap">
              <Button
                variant="Emphasis"
                size="Small"
                onClick={() => handleImportJson(false)}
                className="lowercase"
              >
                apply json live
              </Button>
              <Button
                variant="Standard"
                size="Small"
                onClick={() => handleImportJson(true)}
                className="lowercase"
              >
                stage json for reboot
              </Button>
            </div>

            <Button
              variant="Alert"
              size="Small"
              icon="icon-regular-trash-can"
              onClick={() => {
                resetAllCustomization();
                setImportText(JSON.stringify(DEFAULT_SNAPSHOT, null, 2));
                setImportError(null);
                setImportStatus("all customization reset to defaults");
              }}
              className="lowercase"
            >
              reset everything
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
