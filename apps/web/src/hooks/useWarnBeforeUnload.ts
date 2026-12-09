import { useEffect, useRef } from "react";

type ShouldWarn = boolean | (() => boolean);

/**
 * Asks the browser to confirm before a refresh or tab close while there is
 * unsaved work. Use it wherever in-memory work would be lost on unload.
 *
 * Pass a boolean, or a function that is evaluated at the moment the page is
 * about to unload (so it always sees the latest state, without re-rendering).
 *
 * Only covers real page unloads: client-side navigation (Next.js links,
 * `router.push`) is not intercepted.
 */
export const useWarnBeforeUnload = (shouldWarn: ShouldWarn) => {
  const shouldWarnRef = useRef(shouldWarn);

  useEffect(() => {
    shouldWarnRef.current = shouldWarn;
  }, [shouldWarn]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      const current = shouldWarnRef.current;
      const warn = typeof current === "function" ? current() : current;

      if (warn) event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);
};
