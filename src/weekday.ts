export const WEEKDAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type WeekdayName = (typeof WEEKDAY_NAMES)[number];

const ALIASES: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  weds: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const MS_PER_DAY = 86_400_000;
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface NextOptions {
  inclusive?: boolean;
}

export interface NextResult {
  iso: string;
  weekday: WeekdayName;
  daysAhead: number;
  utcDay: number;
}

export function parseIsoDate(text: string): Date {
  const match = ISO_PATTERN.exec(text.trim());
  if (!match) {
    throw new Error(`expected YYYY-MM-DD, got "${text}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`not a real calendar date: "${text}"`);
  }
  return date;
}

export function formatIsoDate(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function resolveWeekday(text: string): number {
  const key = text.trim().toLowerCase();
  const index = ALIASES[key];
  if (index === undefined) {
    throw new Error(`unknown weekday: "${text}"`);
  }
  return index;
}

export function weekdayName(index: number): WeekdayName {
  if (!Number.isInteger(index) || index < 0 || index > 6) {
    throw new Error(`weekday index out of range: ${index}`);
  }
  return WEEKDAY_NAMES[index];
}

export function nextWeekday(
  fromIso: string,
  target: string,
  options: NextOptions = {},
): NextResult {
  const start = parseIsoDate(fromIso);
  const wanted = resolveWeekday(target);
  let delta = (wanted - start.getUTCDay() + 7) % 7;
  if (delta === 0 && !options.inclusive) {
    delta = 7;
  }
  const date = addDays(start, delta);
  return {
    iso: formatIsoDate(date),
    weekday: weekdayName(wanted),
    daysAhead: delta,
    utcDay: date.getUTCDay(),
  };
}

export function listNext(fromIso: string, target: string, count: number): string[] {
  if (!Number.isInteger(count) || count < 1 || count > 52) {
    throw new Error(`count must be between 1 and 52, got ${count}`);
  }
  const first = parseIsoDate(nextWeekday(fromIso, target).iso);
  const dates: string[] = [];
  for (let step = 0; step < count; step += 1) {
    dates.push(formatIsoDate(addDays(first, step * 7)));
  }
  return dates;
}
