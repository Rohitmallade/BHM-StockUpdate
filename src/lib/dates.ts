import { format } from "date-fns";

export function businessDateString(date = new Date()) {
  return format(date, "yyyy-MM-dd");
}

export function formatBusinessDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return format(new Date(y, m - 1, d), "dd.MM.yyyy");
}
