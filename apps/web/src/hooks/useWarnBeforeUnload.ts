import { useEffect, useRef } from "react";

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
