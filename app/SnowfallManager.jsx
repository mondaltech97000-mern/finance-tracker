
"use client";

import { useEffect, useState } from "react";
import Snowfall from "./Snowfall";
import LeafFall from "./LeafFall";

const defaultSettings = {
  count: 150,
  wind: 0,
  enabled: true,
  leafCount: 35,
  leavesEnabled: false,
};

export default function SnowfallManager() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    setMounted(true);

    try {
      const saved = localStorage.getItem("winter-snow-settings");

      if (saved) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(saved),
        });
      }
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
  }, []);

  if (!mounted) return null;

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
