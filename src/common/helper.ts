export class TimeHelper {
  private date: Date;

  constructor(date: Date) {
    this.date = date;
  }

  getYear(): number {
    return this.date.getFullYear();
  }

  getMonth(): number {
    return this.date.getMonth();
  }

  getDay(): number {
    return this.date.getDate();
  }

  getQuarter(): number {
    return Math.floor(this.date.getMonth() / 3) + 1;
  }

  getDateTime(): string {
    return this.date.toISOString();
  }
}
