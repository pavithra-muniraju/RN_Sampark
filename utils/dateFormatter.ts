export const formatDateYYYYMMDD = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
export const parseToTS = (dateStr?: string): number | null => {
  if (!dateStr) return null;

  // Remove time if present
  const clean = dateStr.includes("T") ? dateStr.split("T")[0] : dateStr;

  const parts = clean.split("-");
  if (parts.length !== 3) return null;

  let y: number, m: number, d: number;

  // Detect format
  if (parts[0].length === 4) {
    // YYYY-MM-DD
    y = Number(parts[0]);
    m = Number(parts[1]);
    d = Number(parts[2]);
  } else {
    // DD-MM-YYYY
    d = Number(parts[0]);
    m = Number(parts[1]);
    y = Number(parts[2]);
  }

  if (!y || !m || !d) return null;

  return new Date(y, m - 1, d).getTime(); // local midnight
}

// ====================== NORMALIZE RANGE ======================
export const normalize = (date: Date): number => {
  return new Date(
    date?.getFullYear(),
    date?.getMonth(),
    date?.getDate()
  ).getTime();
}

export const getDateRangeForPeriod = (
  type: string,
  customRange?: { startDate: Date; endDate: Date }
): { start: Date; end: Date } | null => {
  const now = new Date();

  let start: Date;
  let end: Date;

  switch (type) {
    case "This Week": {
      const day = now.getDay(); // 0 (Sun) - 6 (Sat)
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday start

      start = new Date(now.getFullYear(), now.getMonth(), diff);
      end = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + 6
      );
      break;
    }

    case "This Month": {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0 // last day of month
      );
      break;
    }

    case "Last Month": {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(
        now.getFullYear(),
        now.getMonth(),
        0
      );
      break;
    }

    case "This Quarter": {
      const quarter = Math.floor(now.getMonth() / 3);

      start = new Date(now.getFullYear(), quarter * 3, 1);
      end = new Date(
        now.getFullYear(),
        quarter * 3 + 3,
        0
      );
      break;
    }

    case "Custom": {
      if (!customRange?.startDate || !customRange?.endDate) return null;
      return {
        start: new Date(customRange.startDate),
        end: new Date(customRange.endDate),
      };
    }

    default:
      return null;
  }

  return { start, end };
}