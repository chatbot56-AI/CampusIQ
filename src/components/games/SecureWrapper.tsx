"use client";

import { useEffect, ReactNode } from "react";

export function SecureWrapper({ 
  children, 
  onViolation,
  isFinished = false
}: { 
  children: ReactNode; 
  onViolation: () => void;
  isFinished?: boolean;
}) {
  useEffect(() => {
    // 1. Anti-Tab Switch (Visibility API)
    const handleVisibility = () => {
      // If we are still in the document and it becomes hidden, and game not finished
      if (document.hidden && !isFinished) {
        onViolation();
      }
    };

    // 2. Fullscreen change tracking
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !isFinished) {
        onViolation();
      }
    };

    // 3. Disable Navigation Keys and Developer Tools
    const handleKeys = (e: KeyboardEvent) => {
      // Prevent F12, Ctrl+Shift+I, Ctrl+U
      if (
        e.key === "F12" || 
        (e.ctrlKey && e.shiftKey && e.key === "I") || 
        (e.ctrlKey && e.key === "u")
      ) {
        e.preventDefault();
      }
    };

    // 4. Trap popstate (Browser Back button)
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
      if (!isFinished) {
        // Warning if they try to use the back button
        alert("You cannot leave Secure Mode using the back button. Exit fullscreen to quit the game.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("keydown", handleKeys);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("keydown", handleKeys);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [onViolation, isFinished]);

  return (
    <div 
      className="select-none min-h-screen" 
      onContextMenu={(e) => e.preventDefault()} // Anti-inspect
      style={{ userSelect: "none" }} // Additional anti-selection
    >
      {children}
    </div>
  );
}
