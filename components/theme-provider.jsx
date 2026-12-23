
"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export const backgroundStorageKey = "finance-tracker-background-color";

const backgroundColorIds = new Set([
  "default",
  "blue",
  "sage",
  "lavender",
  "sand",
  "slate",
]);

export function ThemeProvider({ children, ...props }) {
  useEffect(() => {
    const savedBackground = localStorage.getItem(backgroundStorageKey);

    if (!backgroundColorIds.has(savedBackground)) return;

    if (savedBackground === "default") {
      document.documentElement.removeAttribute("data-app-background");
    } else {
      document.documentElement.dataset.appBackground = savedBackground;
    }
  }, []);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
