"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { audioReady, playChime, SOUND_EVENT, unlockAudio } from "@/lib/chime";

type Alert = { id: string; title: string; body: string };

const POLL_MS = 7_000;
const MUTE_KEY = "nopegali_alertes_muettes";

function subscribeSound(notify: () => void) {
  window.addEventListener(SOUND_EVENT, notify);
  return () => window.removeEventListener(SOUND_EVENT, notify);
}

function soundState() {
  if (localStorage.getItem(MUTE_KEY)) return "muted";
  return audioReady() ? "on" : "locked";
}

const SOUND_LABELS = { on: "Son activé", muted: "Son coupé", locked: "Activer le son" };

export function LiveAlerts({ userId }: { userId: string }) {
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [offline, setOffline] = useState(false);
  const sound = useSyncExternalStore(subscribeSound, soundState, () => "locked" as const);
  const failures = useRef(0);

  useEffect(() => {
    // N'importe quel appui sur l'écran suffit à débloquer le son.
    const unlock = () => {
      if (localStorage.getItem(MUTE_KEY) || audioReady()) return;
      void unlockAudio();
    };
    window.addEventListener("click", unlock);
    return () => window.removeEventListener("click", unlock);
  }, []);

  useEffect(() => {
    const seenKey = `nopegali_alertes_vues:${userId}`;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    async function poll() {
      try {
        const response = await fetch("/api/staff/alerts", { cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const { alerts: latest } = (await response.json()) as { alerts: Alert[] };
        if (stopped) return;
        failures.current = 0;
        setOffline(false);
        const stored = sessionStorage.getItem(seenKey);
        const seen = stored ? new Set<string>(JSON.parse(stored)) : null;
        sessionStorage.setItem(seenKey, JSON.stringify(latest.map((alert) => alert.id)));
        const fresh = seen ? latest.filter((alert) => !seen.has(alert.id)) : [];
        if (fresh.length) {
          setAlerts((current) => [...fresh, ...current].slice(0, 4));
          if (!localStorage.getItem(MUTE_KEY)) playChime();
          router.refresh();
        }
      } catch {
        failures.current += 1;
        if (!stopped && failures.current >= 3) setOffline(true);
      } finally {
        if (!stopped) timer = setTimeout(poll, POLL_MS);
      }
    }

    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [router, userId]);

  useEffect(() => {
    // Garde l'écran de la tablette allumé pendant le service, quand le navigateur le permet.
    let lock: WakeLockSentinel | null = null;
    const keepAwake = async () => {
      if (document.visibilityState !== "visible") return;
      lock = (await navigator.wakeLock?.request("screen").catch(() => null)) ?? null;
    };
    void keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    return () => {
      document.removeEventListener("visibilitychange", keepAwake);
      void lock?.release();
    };
  }, []);

  async function toggleSound() {
    if (sound === "on") {
      localStorage.setItem(MUTE_KEY, "1");
    } else {
      localStorage.removeItem(MUTE_KEY);
      await unlockAudio();
      playChime();
    }
    window.dispatchEvent(new Event(SOUND_EVENT));
  }

  return (
    <>
      <button
        type="button"
        className={`sound-toggle ${sound === "on" ? "is-on" : ""}`}
        onClick={(event) => {
          event.stopPropagation();
          void toggleSound();
        }}
        aria-pressed={sound === "on"}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9Z" />
          <path d="M10 20a2.2 2.2 0 0 0 4 0" />
          {sound === "on" ? null : <path d="M3 3l18 18" />}
        </svg>
        {SOUND_LABELS[sound]}
      </button>
      <div className="alert-stack" role="status">
        {offline ? (
          <div className="alert-toast">
            <p>
              <strong>Connexion perdue</strong>
              <br />
              Les nouvelles commandes n&apos;arrivent plus. Vérifiez Internet.
            </p>
          </div>
        ) : null}
        {alerts.map((alert) => (
          <div key={alert.id} className="alert-toast">
            <p className="min-w-0 break-words">
              <strong>{alert.title}</strong>
              <br />
              {alert.body}
            </p>
            <button
              type="button"
              className="remove-btn"
              aria-label="Fermer l'alerte"
              onClick={() => setAlerts((current) => current.filter((entry) => entry.id !== alert.id))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
