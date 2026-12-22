import { useEffect, useState } from "react";

/** Cuenta regresiva hasta una fecha: { days, hours, minutes, seconds, done } */
export function useCountdown(target) {
  const end = new Date(target).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, end - now);
  return {
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
    totalMs: left,
    done: left === 0,
  };
}
