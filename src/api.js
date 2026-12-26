// Local course simulator. All service dates and times are Chicago wall time.
export function clock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(now);
  const { year, month, day, hour, minute } = Object.fromEntries(
    parts.map((x) => [x.type, x.value]),
  );
  const date = year + "-" + month + "-" + day;
  const shift = (n) =>
    new Date(Date.parse(date + "T12:00Z") + n * 86400000)
      .toISOString()
      .slice(0, 10);
  return {
    date,
    time: hour + ":" + minute,
    tomorrow: shift(1),
    max: shift(90),
  };
}
const key = (d, t) => "little-lemon:slot:" + d + ":" + t;
export function fetchAPI(date, now = clock()) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < now.date || date > now.max)
    return [];
  const day = new Date(date + "T12:00Z");
  if (isNaN(day) || day.toISOString().slice(0, 10) !== date) return [];
  const times = Array.from(
    { length: 11 },
    (_, i) => Math.floor(17 + i / 2) + (i % 2 ? ":30" : ":00"),
  );
  return times.filter(
    (t, i) =>
      (date > now.date || t > now.time) &&
      (day.getUTCDate() + i) % 5 !== 0 &&
      !localStorage.getItem(key(date, t)),
  );
}
export function initializeTimes(date = clock().tomorrow) {
  return fetchAPI(date);
}
export function updateTimes(state, action) {
  return action.type === "DATE_CHANGED" ? fetchAPI(action.date) : state;
}
export function validate(v, times) {
  const errors = {};
  const now = clock();
  if (!v.date || v.date < now.date || v.date > now.max)
    errors.date = "Choose a date in the next 90 days.";
  if (!times.includes(v.time)) errors.time = "Select an available time.";
  if (!Number.isInteger(+v.guests) || +v.guests < 1 || +v.guests > 10)
    errors.guests = "Enter 1 to 10 guests.";
  if (!["Dinner", "Birthday", "Anniversary", "Other"].includes(v.occasion))
    errors.occasion = "Choose an occasion.";
  if (v.name.trim().length < 2) errors.name = "Enter at least two characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))
    errors.email = "Enter a valid email address.";
  return errors;
}
export async function submitAPI(v) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (Object.keys(validate(v, fetchAPI(v.date))).length) return false;
  const reference = crypto.randomUUID().slice(0, 8).toUpperCase();
  localStorage.setItem(key(v.date, v.time), reference);
  return reference;
}
