import { useEffect, useState } from "react";

/** The current time, refreshed every 20 seconds. */
export default function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
