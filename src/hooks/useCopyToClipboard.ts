import { useState, useRef, useEffect, useCallback } from "react";

async function writeTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback on insecure origins / denied permissions
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function useCopyToClipboard(resetDelayMs = 1500) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback(
    async (text: string, id = "default"): Promise<boolean> => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const ok = await writeTextWithFallback(text);
      if (ok) {
        setFailedId(null);
        setCopiedId(id);
      } else {
        setCopiedId(null);
        setFailedId(id);
      }

      timerRef.current = setTimeout(() => {
        setCopiedId(null);
        setFailedId(null);
        timerRef.current = null;
      }, resetDelayMs);

      return ok;
    },
    [resetDelayMs]
  );

  const resetCopyState = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopiedId(null);
    setFailedId(null);
  }, []);

  return { copiedId, failedId, copy, resetCopyState };
}
