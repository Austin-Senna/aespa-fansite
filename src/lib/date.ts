const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** '2021-05-17' -> '17 May 2021'. Every date the site shows goes through here. Built from the string's parts: `new Date` would read it as UTC and can shift the day. */
export function writtenDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
