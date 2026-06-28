export const DEFAULT_START_HOUR = 9;
export const DEFAULT_END_HOUR = 21;

/** "14:00:00" -> "2:00 PM" */
export function formatTime(time: string): string {
  const [hStr, mStr] = time.split(":");
  const hour = parseInt(hStr, 10);
  const minute = mStr ?? "00";
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

/** Pad an hour number to an "HH:00:00" string. */
function hourToTime(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00:00`;
}

/** (9, 12) -> ["09:00:00", "10:00:00", "11:00:00"] */
export function hourlySlots(
  startHour: number = DEFAULT_START_HOUR,
  endHour: number = DEFAULT_END_HOUR,
): string[] {
  const slots: string[] = [];
  for (let hour = startHour; hour < endHour; hour++) {
    slots.push(hourToTime(hour));
  }
  return slots;
}

/** "14:00:00" -> "15:00:00" */
export function slotEndTime(startTime: string): string {
  const hour = parseInt(startTime.split(":")[0], 10);
  return hourToTime(hour + 1);
}
