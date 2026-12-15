"use client";

import { useEffect, useMemo, useState } from "react";

const LAUNCH_AT = new Date("2026-12-25T18:00:00+05:30");

type Parts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

function getParts(now: number): Parts {
  const diff = LAUNCH_AT.getTime() - now;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    done: false,
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const UNITS: { key: keyof Omit<Parts, "done">; label: string }[] = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
];

export default function Countdown() {
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    const tick = () => setParts(getParts(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const launchLabel = useMemo(
    () =>
      LAUNCH_AT.toLocaleString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      }),
    [],
  );

  return (
    <div className="w-full">
      <p className="mb-4 text-center text-sm text-[#666]">
        Launching {launchLabel}
      </p>

      <div
        className="flex items-start justify-center gap-1 sm:gap-2"
        role="timer"
        aria-live="polite"
        aria-label={
          parts
            ? parts.done
              ? "We are live"
              : `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds remaining`
            : "Loading countdown"
        }
      >
        {UNITS.map(({ key, label }, index) => {
          const value = parts ? pad(parts[key]) : "--";
          return (
            <div key={key} className="flex items-start">
              {index > 0 ? (
                <span
                  className="mx-1 mt-1 text-2xl font-semibold text-[#d4af37] sm:mx-2 sm:mt-1.5 sm:text-3xl"
                  aria-hidden="true"
                >
                  :
                </span>
              ) : null}
              <div className="flex min-w-[3.6rem] flex-col items-center sm:min-w-[4.5rem]">
                <span className="text-[1.85rem] font-bold tabular-nums leading-none text-[#111] sm:text-4xl md:text-[2.75rem]">
                  {value}
                </span>
                <span className="mt-2 text-[11px] text-[#777] sm:text-xs">
                  {label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {parts?.done ? (
        <p className="mt-4 text-center text-sm font-bold text-[#c5a035]">
          We&apos;re live — welcome.
        </p>
      ) : null}
    </div>
  );
}
