"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <button className="pm-outline" aria-label="Change theme">◐</button>;
  const dark = theme === "dark";
  return (
    <button className="pm-outline inline-flex items-center gap-2" onClick={() => setTheme(dark ? "light" : "dark")} aria-label="Toggle theme">
      {dark ? <Moon size={16}/> : <Sun size={16}/>}
      <span className="text-sm">{dark ? "Dark" : "Light"}</span>
    </button>
  );
}
