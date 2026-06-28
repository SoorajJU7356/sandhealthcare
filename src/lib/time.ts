/** Format a time string (HH:mm:ss or HH:mm) for display */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** Generate hourly slot start times between startHour and endHour (exclusive end) */
export function hourlySlots(startHour: number, endHour: number): string[] {
  const slots: string[] = [];
  for (let h = startHour; h < endHour; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00:00`);
  }
  return slots;
}

/** End time for a 1-hour slot */
export function slotEndTime(startTime: string): string {
  const [h] = startTime.split(":").map(Number);
  return `${String(h + 1).padStart(2, "0")}:00:00`;
}

export const DEFAULT_START_HOUR = 9;
export const DEFAULT_END_HOUR = 21;
