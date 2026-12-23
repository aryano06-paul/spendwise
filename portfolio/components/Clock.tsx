"use client";
import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function Clock({ year = false }: { year?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="whitespace-nowrap">
      <time suppressHydrationWarning>{now ? fmt.format(now) : "--:--:--"}</time> IST
      {year && <> © {(now ?? new Date()).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", year: "numeric" })}</>}
    </span>
  );
}
