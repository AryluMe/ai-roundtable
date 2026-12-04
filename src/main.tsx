import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import "./tokens.css";
import "./ai-council.css";
import "./app.css";
import { RoundtableApp } from "./RoundtableApp";

const THEME_STORAGE_KEY = "roundtable.theme.v1";

function readInitialTheme(): "light" | "dark" {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* Ignore restricted storage in embedded webviews. */
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function applyThemeToDocument(mode: "light" | "dark"): void {
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", mode === "dark" ? "#0b0b0d" : "#f6f5f8");
  }
}

function Root() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const initial = readInitialTheme();
    applyThemeToDocument(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* Ignore storage failure. */
    }
  }, [theme]);

  return (
    <Theme appearance={theme} accentColor="iris" grayColor="gray" radius="large" scaling="100%">
      <RoundtableApp
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
      />
    </Theme>
  );
}

const container = document.getElementById("root");
if (container) {
  createRoot(container).render(<Root />);
}
