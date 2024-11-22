export function getYearAndQuarter(date: Date): {
  year: number;
  quarter: number;
} {
  const year = date.getFullYear();
  const month = date.getMonth(); // getMonth() returns 0-11
  const quarter = Math.floor(month / 3) + 1;
  return { year, quarter };
}
