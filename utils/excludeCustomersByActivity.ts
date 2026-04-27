import { ACTIVITY_CONFIG, optionToKeyMap } from "@/constants/Constant";
import { getDateRangeForPeriod, normalize, parseToTS } from "./dateFormatter";

export const excludeCustomersByActivity = (
  data: any[],
  noActivityFilter: {
    title: string;
    option: string[];
  },
  selectedRange?: { start: Date; end: Date }
) => {
  if (!noActivityFilter?.title || !noActivityFilter?.option?.length) {
    return data;
  }
  const range = getDateRangeForPeriod(
    noActivityFilter.title,
    selectedRange
  );

  if (!range) return data;

  const start = normalize(range.start);
  const end = normalize(range.end);

  const selectedLabels = noActivityFilter.option;

  return data?.filter((customer) => {
    // loop selected activity types
    for (let i = 0; i < selectedLabels.length; i++) {
      const label = selectedLabels[i];
      const config = ACTIVITY_CONFIG[label as keyof typeof ACTIVITY_CONFIG];
      if (!config) continue;

      const records = customer[config.key];
      if (!Array.isArray(records) || records.length === 0) continue;

      // loop records
      for (let j = 0; j < records.length; j++) {
        const record = records[j];

        const ts = parseToTS(record[config.dateField]);
        if (ts === null) continue;

        if (ts >= start && ts <= end) {
          return false; // ❌ EXCLUDE CUSTOMER (early exit)
        }
      }
    }

    return true; // ✅ KEEP CUSTOMER
  });
}
export const buildActivityMaps = (data2, options) => {
  const selectedKeys = options.map(opt => optionToKeyMap[opt]);

  const result = {};

  selectedKeys.forEach((key) => {
    const records = data2[key] || [];
    const map = new Map();

    for (let i = 0; i < records.length; i++) {
      const item = records[i];
      const customerCode = item.customerCode;
      if (!customerCode) continue;

      if (!map.has(customerCode)) {
        map.set(customerCode, []);
      }

      map.get(customerCode).push(item); // ✅ no transformation
    }

    result[key] = map;
  });

  return result;
};