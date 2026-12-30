"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useCopy() {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      // Clipboard access is refused in some embeds and over plain http;
      // say so rather than showing a confirmation that did not happen.
      setStatus("Unable to copy. Select and copy the text manually.");
    }
    timer.current = setTimeout(() => setStatus(""), 3000);
  }, []);

  return { hasCopied: status === "Copied", status, copy };
}
