/**
 * Opening-hours helpers shared by the venue page and owner tools.
 *
 * Conventions match the backend (Place module MODULE.md):
 * - day_of_week: 0 = Sunday ... 6 = Saturday
 * - times are Africa/Addis_Ababa wall-clock "HH:MM" (UTC+3, no DST)
 * - opens_at > closes_at = overnight shift, opens_at === closes_at = open 24 hours
 * - no rows at all = "Hours not listed" (never guessed)
 */

export const ADDIS_TIMEZONE = 'Africa/Addis_Ababa';
export const HOURS_NOT_LISTED = 'Hours not listed';

/** Index = day_of_week. */
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Display order for schedules: Monday first, Sunday last. */
export const DISPLAY_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** "18:00" or "18:00:00" -> minutes after midnight (null when missing/invalid). */
export function toMinutes(time) {
  if (!time || typeof time !== 'string') return null;
  const [h, m] = time.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/** "18:00" -> "6:00 PM". */
export function formatTime(time) {
  const minutes = toMinutes(time);
  if (minutes === null) return '';
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function hasTimes(row) {
  return Boolean(row) && !row.is_closed && toMinutes(row.opens_at) !== null && toMinutes(row.closes_at) !== null;
}

/** Human label for one day's row. */
export function formatDayHours(row) {
  if (!row) return HOURS_NOT_LISTED;
  if (row.is_closed) return 'Closed';
  if (!hasTimes(row)) return HOURS_NOT_LISTED;

  const opens = toMinutes(row.opens_at);
  const closes = toMinutes(row.closes_at);
  if (opens === closes) return 'Open 24 hours';

  const range = `${formatTime(row.opens_at)} – ${formatTime(row.closes_at)}`;
  return opens > closes ? `${range} (next day)` : range;
}

/** Current weekday and minutes-after-midnight in Addis Ababa, whatever the device timezone. */
export function getAddisNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ADDIS_TIMEZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    dayOfWeek: WEEKDAY_INDEX[get('weekday')],
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

/**
 * 7 entries in display order, each with the matching row (or null) and its label.
 * When the venue has no hours at all every label is "Hours not listed".
 */
export function buildWeeklySchedule(hours = []) {
  const byDay = new Map(hours.map((row) => [Number(row.day_of_week), row]));
  const hasSchedule = byDay.size > 0;

  return DISPLAY_DAY_ORDER.map((dayOfWeek) => {
    const row = byDay.get(dayOfWeek) || null;
    let label = formatDayHours(row);
    // A listed schedule with no row for a day means closed that day (OSM semantics).
    if (hasSchedule && !row) label = 'Closed';
    return { dayOfWeek, dayName: DAY_NAMES[dayOfWeek], row, label };
  });
}

/**
 * Client-side mirror of CheckIsOpenNowAction so the badge stays live while the
 * page is open. Returns true (open), false (closed) or null (hours not listed).
 */
export function computeOpenStatus(hours = [], date = new Date()) {
  if (!hours.length) return null;

  const byDay = new Map(hours.map((row) => [Number(row.day_of_week), row]));
  const { dayOfWeek, minutes } = getAddisNow(date);
  const yesterday = byDay.get((dayOfWeek + 6) % 7);

  if (hasTimes(yesterday)) {
    const yOpen = toMinutes(yesterday.opens_at);
    const yClose = toMinutes(yesterday.closes_at);
    if (yOpen > yClose && minutes < yClose) return true;
  }

  const today = byDay.get(dayOfWeek);
  if (!today || today.is_closed) return false;
  if (!hasTimes(today)) return null;

  const opens = toMinutes(today.opens_at);
  const closes = toMinutes(today.closes_at);
  if (opens === closes) return true;
  if (opens < closes) return opens <= minutes && minutes < closes;
  return minutes >= opens;
}

export function openStatusLabel(isOpen) {
  if (isOpen === true) return 'Open now';
  if (isOpen === false) return 'Closed now';
  return HOURS_NOT_LISTED;
}
