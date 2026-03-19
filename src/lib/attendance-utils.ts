// 勤務時間を計算（時間単位）
export function calculateWorkHours(
  clockIn: Date,
  clockOut: Date | null,
  breakMinutes: number
): number | null {
  if (!clockOut) return null;
  const diffMs = clockOut.getTime() - clockIn.getTime();
  const diffMinutes = diffMs / (1000 * 60);
  const workMinutes = diffMinutes - breakMinutes;
  return Math.max(0, workMinutes / 60);
}

// 時刻を "HH:MM" 形式にフォーマット
export function formatTime(date: Date | string | null): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

// 勤務時間を "8時間30分" 形式にフォーマット
export function formatHours(hours: number | null): string {
  if (hours === null) return "-";
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}時間`;
  return `${h}時間${m}分`;
}

// 日付を "YYYY-MM-DD" 形式にフォーマット
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
