// The rules behind the things to try. Plain functions, so that the tests can check them.

export type Kind = 'text' | 'email' | 'number' | 'date' | 'yesno' | 'file' | 'serial';
export const KINDS: [kind: Kind, name: string][] = [
  ['text', 'Text'], ['email', 'Email'], ['number', 'Number'], ['date', 'Date'], ['yesno', 'Yes or no'], ['file', 'File'], ['serial', 'Numbered by itself'],
];
export interface Field { id: number; name: string; kind: Kind; required: boolean; unique: boolean }
export type Row = Record<number, string>;

/** What is wrong with a new record, in the words a person would use. */
export function problems(fields: Field[], row: Row, rows: Row[]): string[] {
  const wrong: string[] = [];
  for (const field of fields) {
    if (field.kind === 'serial' || field.kind === 'yesno') continue;
    const value = (row[field.id] ?? '').trim();
    if (!value) { if (field.required) wrong.push(`${field.name} is required`); continue; }
    if (field.kind === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) wrong.push(`${field.name}: enter a valid email address`);
    if (field.kind === 'number' && !Number.isFinite(Number(value))) wrong.push(`${field.name} must be a number`);
    if (field.unique && rows.some((one) => (one[field.id] ?? '').trim().toLowerCase() === value.toLowerCase())) wrong.push(`A record with ${field.name} “${value}” already exists`);
  }
  return wrong;
}

export const serial = (count: number) => `No. ${String(count + 1).padStart(4, '0')}`;

/** What the API of these fields lets an app do. Words only: addresses and keys are nobody's business here. */
export function offers(fields: Field[]): string[] {
  const names = (test: (one: Field) => boolean) => fields.filter(test).map((one) => one.name).join(', ');
  const all = names(() => true);
  return [
    `Add a record with ${all}`,
    'List records, search them with filters, sort them and page through them',
    'Open one record, change parts of it, or delete it',
    ...(names((one) => one.required) ? [`Refuse a record without ${names((one) => one.required)}`] : []),
    ...(names((one) => one.unique) ? [`Refuse a second record with the same ${names((one) => one.unique)}`] : []),
    ...(names((one) => one.kind === 'email') ? [`Check that ${names((one) => one.kind === 'email')} looks like an email address`] : []),
    ...(names((one) => one.kind === 'serial') ? [`Give each record the next ${names((one) => one.kind === 'serial')} by itself`] : []),
    ...(names((one) => one.kind === 'file') ? [`Take a file for ${names((one) => one.kind === 'file')}, after checking its type and size`] : []),
    'Make a PDF of a page, and email a record when that is set up',
  ];
}

export type Status = 'present' | 'home' | 'leave' | 'sick' | 'holiday' | 'weekend';
export const STATUSES: [status: Status, name: string][] = [['present', 'Present'], ['home', 'From home'], ['leave', 'Leave'], ['sick', 'Sick leave'], ['holiday', 'Holiday'], ['weekend', 'Weekend']];
export interface Day { name: string; status: Status; hours: number }
export const works = (status: Status) => status === 'present' || status === 'home';

/** The totals of a timesheet. In this sample, a working day is eight hours and what is above that is overtime. */
export function totals(days: Day[]): { hours: number; working: number; leave: number; overtime: number } {
  const at = days.filter((day) => works(day.status));
  return {
    hours: at.reduce((sum, day) => sum + day.hours, 0),
    working: at.length,
    leave: days.filter((day) => day.status === 'leave' || day.status === 'sick').length,
    overtime: at.reduce((sum, day) => sum + Math.max(0, day.hours - 8), 0),
  };
}

/** Amounts in cents, so that sums stay exact. */
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const cents = (text: string) => Math.round(Number(text.replace(/[^0-9.]/g, '')) * 100);
export const RECEIPT = { shop: 'Lakeshore Fuel', date: 'May 12', lines: [['Fuel, 14.1 gallons', 4890], ['Coffee', 350]] as [string, number][], tax: 580, read: 5320 };
export const receiptTotal = () => RECEIPT.lines.reduce((sum, [, amount]) => sum + amount, RECEIPT.tax);
