import { useEffect, useRef } from "react";

/**
 * Asks the browser to confirm before a refresh or tab close while there is
 * unsaved work. Use it wherever in-memory work would be lost on unload.
 *
 * `hasUnsavedWork` is evaluated at the moment the page is about to unload, so
 * it always sees the latest state without needing a re-render.
 *
 * Only covers real page unloads: client-side navigation (Next.js links,
 * `router.push`) is not intercepted.
 */
export const useWarnBeforeUnload = (hasUnsavedWork: () => boolean) => {
  const hasUnsavedWorkRef = useRef(hasUnsavedWork);

  useEffect(() => {
    hasUnsavedWorkRef.current = hasUnsavedWork;
  }, [hasUnsavedWork]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedWorkRef.current()) event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);
};
