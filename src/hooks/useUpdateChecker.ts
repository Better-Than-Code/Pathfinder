import { useState, useEffect, useCallback } from "react";

export interface ReleaseManifest {
  appName: string;
  packageName: string;
  version: string;
  versionCode: number;
  buildTime: string;
  sha256: string;
  sizeBytes: number;
  downloadUrl: string;
  aliasUrl: string;
  features: string[];
}

const INSTALLED_BUILD_TIME_KEY = "pathfinder_installed_build_time";
const DISMISSED_BUILD_TIME_KEY = "pathfinder_dismissed_build_time";

export function useUpdateChecker() {
  const [manifest, setManifest] = useState<ReleaseManifest | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkNow = useCallback(async () => {
    setIsChecking(true);
    setError(null);
    try {
      const res = await fetch("/apk/manifest.json?t=" + Date.now());
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: Failed to fetch release manifest`);
      }
      const data: ReleaseManifest = await res.json();
      setManifest(data);

      const installedBuildTime = localStorage.getItem(INSTALLED_BUILD_TIME_KEY);
      const dismissedBuildTime = localStorage.getItem(DISMISSED_BUILD_TIME_KEY);

      // Check if build is newer than installed build time
      const isNewerThanInstalled = !installedBuildTime || new Date(data.buildTime) > new Date(installedBuildTime);
      const isCurrentlyDismissed = dismissedBuildTime === data.buildTime;

      setUpdateAvailable(isNewerThanInstalled);
      setIsDismissed(isCurrentlyDismissed);
    } catch (err: any) {
      console.warn("Update check failed:", err.message);
      setError(err.message || "Failed to check for updates");
      setUpdateAvailable(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkNow();
  }, [checkNow]);

  const markInstalled = useCallback(() => {
    if (manifest) {
      localStorage.setItem(INSTALLED_BUILD_TIME_KEY, manifest.buildTime);
      localStorage.removeItem(DISMISSED_BUILD_TIME_KEY);
      setUpdateAvailable(false);
      setIsDismissed(false);
    }
  }, [manifest]);

  const dismiss = useCallback(() => {
    if (manifest) {
      localStorage.setItem(DISMISSED_BUILD_TIME_KEY, manifest.buildTime);
      setIsDismissed(true);
    }
  }, [manifest]);

  return {
    manifest,
    isChecking,
    updateAvailable: updateAvailable && !isDismissed,
    hasUpdate: updateAvailable,
    isDismissed,
    error,
    checkNow,
    markInstalled,
    dismiss,
  };
}
