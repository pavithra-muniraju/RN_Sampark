import { useEffect, useState } from "react";

type GetTimeFn = () => Promise<number | null>;

type Options = {
  intervalMs?: number;
  prefix?: string; // "Logged in at" | "Checked in"
};

export const useCheckinTimer = (
  getTimeFn: GetTimeFn,
  options?: Options,
  refreshKey?: number // 👈 add this
) => {
  const [timingText, setTimingText] = useState<string>("");
  const [sessionDuration, setSessionDuration] = useState<string>("");

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    const startTimer = async () => {
      const startTime = await getTimeFn();
      if (!startTime) return;

      const update = () => {
        const diff = Date.now() - startTime;

        const totalMinutes = Math.floor(diff / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        setSessionDuration(`${hours}h ${minutes}m`);

        const formattedTime = new Date(startTime).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        setTimingText(
          `${options?.prefix ?? "Started at"} ${formattedTime}`
        );
      };

      update();
      interval = setInterval(update, options?.intervalMs ?? 30_000);
    };

    startTimer();

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [getTimeFn, options?.intervalMs, options?.prefix,refreshKey]);


  return {
    timingText,
    sessionDuration,
  };
};
