import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export const BATTERY_THRESHOLD = 80;
const FULL_CAPACITY_WH = 43.65;
const DESIGN_CAPACITY_WH = 52.5;
export const TOTAL_RAM_GIB = 15.0;
export const TOTAL_ZRAM_GIB = 7.6;

export interface LiveTelemetryState {
  batteryLevel: number;
  isPluggedIn: boolean;
  cpuTemp: number;
  fanRpm: number;
  cpuFreqMhz: number;
  ramUsedGib: number;
  zramUsedGib: number;
}

interface TelemetryContextType extends LiveTelemetryState {
  batteryWh: string;
  batteryHealthPct: number;
  ramUsedPct: number;
  isThresholdReached: boolean;
  powerStatusLabel: string;
  setIsPluggedIn: (plugged: boolean) => void;
  togglePluggedIn: () => void;
  rerollTelemetry: () => void;
}

const TelemetryContext = createContext<TelemetryContextType | null>(null);

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function computeFanRpm(temp: number): number {
  // ThinkPad fan curve: quiet floor around 1850 rpm, ramps up above 54C
  const base = temp <= 48 ? 1850 : 1850 + (temp - 48) * 115;
  return Math.round(clamp(base + randBetween(-65, 65), 1800, 4200));
}

function createRandomTelemetry(plugged: boolean): LiveTelemetryState {
  const batteryLevel = plugged
    ? Math.round(randBetween(38, 76))
    : Math.round(randBetween(24, 72));
  const cpuTemp = Number(
    (plugged ? randBetween(51.0, 66.0) : randBetween(44.0, 58.0)).toFixed(1)
  );
  const cpuFreqMhz = Math.round(
    plugged ? randBetween(2200, 4450) : randBetween(1200, 3400)
  );
  const ramUsedGib = Number(randBetween(4.3, 9.8).toFixed(1));
  const zramUsedGib = Number(randBetween(0.5, 2.3).toFixed(1));

  return {
    batteryLevel,
    isPluggedIn: plugged,
    cpuTemp,
    fanRpm: computeFanRpm(cpuTemp),
    cpuFreqMhz,
    ramUsedGib,
    zramUsedGib,
  };
}

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LiveTelemetryState>(() =>
    createRandomTelemetry(false)
  );

  // Live sensor jitter & charging/discharging simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => {
        let nextBattery = prev.batteryLevel;
        if (prev.isPluggedIn) {
          if (prev.batteryLevel < BATTERY_THRESHOLD) {
            nextBattery = Math.min(BATTERY_THRESHOLD, prev.batteryLevel + 1);
          }
        } else if (prev.batteryLevel > 8) {
          // Gentle discharge step (~every other tick on average)
          nextBattery = Math.random() < 0.6 ? prev.batteryLevel - 1 : prev.batteryLevel;
        }

        const tempAnchor = prev.isPluggedIn && nextBattery < BATTERY_THRESHOLD ? 58 : 49;
        const tempDrift = (tempAnchor - prev.cpuTemp) * 0.15 + randBetween(-1.4, 1.4);
        const nextTemp = Number(clamp(prev.cpuTemp + tempDrift, 41.0, 79.0).toFixed(1));

        const freqMin = prev.isPluggedIn ? 1800 : 800;
        const freqMax = prev.isPluggedIn ? 4650 : 3800;
        const nextFreq = Math.round(
          clamp(prev.cpuFreqMhz + randBetween(-420, 420), freqMin, freqMax)
        );

        const nextRam = Number(
          clamp(prev.ramUsedGib + randBetween(-0.2, 0.2), 3.6, 12.8).toFixed(1)
        );
        const nextZram = Number(
          clamp(prev.zramUsedGib + randBetween(-0.1, 0.1), 0.3, 4.2).toFixed(1)
        );

        return {
          ...prev,
          batteryLevel: nextBattery,
          cpuTemp: nextTemp,
          fanRpm: computeFanRpm(nextTemp),
          cpuFreqMhz: nextFreq,
          ramUsedGib: nextRam,
          zramUsedGib: nextZram,
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const setIsPluggedIn = useCallback((plugged: boolean) => {
    setState((prev) => ({
      ...prev,
      isPluggedIn: plugged,
    }));
  }, []);

  const togglePluggedIn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPluggedIn: !prev.isPluggedIn,
    }));
  }, []);

  const rerollTelemetry = useCallback(() => {
    setState((prev) => createRandomTelemetry(prev.isPluggedIn));
  }, []);

  const isThresholdReached =
    state.isPluggedIn && state.batteryLevel >= BATTERY_THRESHOLD;

  const powerStatusLabel = !state.isPluggedIn
    ? "discharging"
    : isThresholdReached
    ? `capped at ${BATTERY_THRESHOLD}%`
    : "charging (ac)";

  const batteryWh = ((state.batteryLevel / 100) * FULL_CAPACITY_WH).toFixed(2);
  const batteryHealthPct = Math.round((FULL_CAPACITY_WH / DESIGN_CAPACITY_WH) * 100);
  const ramUsedPct = Math.round((state.ramUsedGib / TOTAL_RAM_GIB) * 100);

  return (
    <TelemetryContext.Provider
      value={{
        ...state,
        batteryWh,
        batteryHealthPct,
        ramUsedPct,
        isThresholdReached,
        powerStatusLabel,
        setIsPluggedIn,
        togglePluggedIn,
        rerollTelemetry,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry() {
  const ctx = useContext(TelemetryContext);
  if (!ctx) throw new Error("useTelemetry must be used within TelemetryProvider");
  return ctx;
}
