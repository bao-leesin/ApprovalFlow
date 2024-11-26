export const timeHelper = {
  getYear: (date: Date): number => date.getFullYear(),
  getMonth: (date: Date): number => date.getMonth(),
  getDay: (date: Date): number => date.getDate(),
  getQuarter: (date: Date): number => Math.floor(date.getMonth() / 3) + 1,
  getDateTime: (date: Date): string => date.toISOString(),
};
