
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Snowfall from "./Snowfall";
import LeafFall from "./LeafFall";

const defaultSettings = {
  count: 150,
  wind: 0,
  enabled: false,
  leafCount: 35,
  leavesEnabled: false,
};

export default function SnowfallManager() {
  const { isLoaded, isSignedIn, userId } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    if (!isLoaded) return;

    setMounted(true);

    if (!isSignedIn || !userId) {
      setSettings(defaultSettings);
      return;
    }

    const storageKey = `winter-snow-settings-${userId}`;

    try {
      const saved = localStorage.getItem(storageKey);

      setSettings(
        saved
          ? { ...defaultSettings, ...JSON.parse(saved) }
          : defaultSettings
      );
    } catch {
      setSettings(defaultSettings);
    }

    const handleSettingsChange = (event) => {
      setSettings((previous) => ({
        ...previous,
        ...event.detail,
      }));
    };

    window.addEventListener(
      "winter-settings-change",
      handleSettingsChange
    );

    return () => {
      window.removeEventListener(
        "winter-settings-change",
        handleSettingsChange
      );
    };
  }, [isLoaded, isSignedIn, userId]);

  if (!mounted || !isLoaded || !isSignedIn) return null;

  return (
    <>
      <Snowfall
        count={settings.count}
        wind={settings.wind}
        enabled={settings.enabled}
      />

      <LeafFall
        count={settings.leafCount}
        wind={settings.wind}
        enabled={settings.leavesEnabled}
      />
    </>
  );
}
