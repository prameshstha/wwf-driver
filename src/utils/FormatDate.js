// Pads a number to 2 digits
const pad = (val) => val.toString().padStart(2, "0");

/**
 * Converts a UTC string or Date to local Date object.
 * Assumes input is in "YYYY-MM-DD HH:mm:ss" or Date.
 */
function parseUTCToLocalDate(utcInput) {
  if (!utcInput) return null;

  let input = utcInput;

  // Convert "YYYY-MM-DD HH:mm:ss" to ISO format
  if (typeof utcInput === "string" && utcInput.includes(" ")) {
    input = utcInput.replace(" ", "T") + "Z";
  }

  const date = new Date(input);
  return isNaN(date) ? null : date;
}

// ========== FORMATTERS IN LOCAL TIME ==========

// Format: 2025-07-26 02:34:45 PM
export function fromUTCToFullDateTime12h(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  if (!date) return "";

  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());

  let h = date.getHours();
  const min = pad(date.getMinutes());
  const sec = pad(date.getSeconds());

  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  h = pad(h);

  return `${y}-${m}-${d} ${h}:${min}:${sec} ${ampm}`;
}

// Format: 2025-07-26 14:34:45
export function fromUTCToFullDateTime24h(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  if (!date) return "";

  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  const sec = pad(date.getSeconds());

  return `${y}-${m}-${d} ${h}:${min}:${sec}`;
}

// Format: 07/26/2025
export function fromUTCToShortDate(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  return date ? date.toLocaleDateString("en-US") : "";
}

// Format: July 26, 2025
export function fromUTCToLongDate(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  return date
    ? date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
}

// Format: Jul 26, 2025
export function fromUTCToShortMonthDate(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  return date
    ? date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";
}

// Format: 02:34:45 PM
export function fromUTCToTime12h(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  return date ? date.toLocaleTimeString("en-US") : "";
}

// Format: 14:34:45
export function fromUTCToTime24h(utcInput) {
  const date = parseUTCToLocalDate(utcInput);
  if (!date) return "";

  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  const sec = pad(date.getSeconds());

  return `${h}:${min}:${sec}`;
}

/**
 * Converts a local date (string or Date) to a UTC datetime string.
 * Format: "YYYY-MM-DD HH:mm:ss" (Laravel-compatible)
 */
export function toUTCDateTimeString(localInput) {
  const date =
    typeof localInput === "string"
      ? new Date(localInput)
      : localInput instanceof Date
      ? localInput
      : null;

  if (!date || isNaN(date.getTime())) return "";

  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const h = pad(date.getUTCHours());
  const min = pad(date.getUTCMinutes());
  const sec = pad(date.getUTCSeconds());

  return `${y}-${m}-${d} ${h}:${min}:${sec}`;
}
