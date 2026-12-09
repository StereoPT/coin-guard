import { useEffect } from "react";

/**
 * Asks the browser to confirm before a refresh or tab close while `when` is
 * true. Use it wherever in-memory work would be lost on unload.
 *
 * Only covers real page unloads: client-side navigation (Next.js links,
 * `router.push`) is not intercepted.
 */
export const useWarnBeforeUnload = (when: boolean) => {
  useEffect(() => {
    if (!when) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [when]);
};
