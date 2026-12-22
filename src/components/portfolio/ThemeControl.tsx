import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "system" | "light" | "dark";

const themeModes: ThemeMode[] = ["system", "light", "dark"];

function nextTheme(current: ThemeMode): ThemeMode {
  if (current === "system") return "light";
  if (current === "light") return "dark";
  return "system";
}

export function ThemeControl() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const stored = window.localStorage.getItem("fm-theme");
    if (stored === "system" || stored === "light" || stored === "dark") {
      setMode(stored);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const preference = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const isDark = mode === "dark" || (mode === "system" && preference.matches);
      root.classList.toggle("dark", isDark);
      root.dataset["theme"] = isDark ? "dark" : "light";
    };

    applyTheme();
    preference.addEventListener("change", applyTheme);
    window.localStorage.setItem("fm-theme", mode);

    return () => preference.removeEventListener("change", applyTheme);
  }, [mode]);

  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;

  return (
    <button
      aria-label={`Theme: ${mode}. Switch to ${nextTheme(mode)} mode.`}
      className="theme-control"
      onClick={() => setMode(nextTheme(mode))}
      title={`Theme: ${mode}`}
      type="button"
    >
      <Icon aria-hidden="true" size={15} strokeWidth={1.7} />
      <span>{mode}</span>
    </button>
  );
}

export { themeModes };