const monthsAZ = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
];

export function articleDetailDateFormat(dateISO: string | Date) {
  const d = new Date(dateISO);
  return `${d.getUTCDate()} ${monthsAZ[d.getUTCMonth()]}, ${d.getUTCFullYear()}`;
}

export function formatDateISO(dateISO: string | Date, reverse = false) {
  const d = new Date(dateISO);
  return reverse
    ? `${monthsAZ[d.getUTCMonth()]} ${d.getUTCDate()}`
    : `${d.getUTCDate()} ${monthsAZ[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}