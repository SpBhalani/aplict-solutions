/** Application form fields and validation, shared by the form and the API route. */
import { checkBusinessEmail, normaliseEmail } from './emailBlocklist';
import { DIAL_CODES } from './countries';

export const DEPARTMENTS = [
  'Customer Support', 'Sales', 'Marketing', 'Operations', 'IT / Technology', 'Product', 'Finance', 'Human Resources',
  "Founder's Office / Management", 'Other',
];
export const LEVELS = ['C-suite / MD / Founder', 'VP / Directors / HoDs', 'Managers / Team Leads', 'Associates / Interns'];
export const PLAN_NAMES = ['Explore', 'Integrate', 'Customise', 'Not selected'];

export interface Application {
  fullName: string; countryCode: string; mobile: string; email: string; company: string;
  department: string; level: string; consent: boolean;
}
export type Field = keyof Application;
export const EMPTY_APPLICATION: Application = {
  fullName: '', countryCode: '+91', mobile: '', email: '', company: '', department: '', level: '', consent: false,
};
export const FIELD_ORDER: Field[] = ['fullName', 'mobile', 'email', 'company', 'department', 'level', 'consent'];

export const cleanMobile = (v: string) => v.replace(/[\s-]/g, '');
// Letters in any script, spaces and name punctuation. Keeps links and markup out of the auto-reply.
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{0,59}$/u;

export function validateApplication(v: Application): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (!v.fullName.trim()) errors.fullName = 'Please enter your full name.';
  else if (!NAME.test(v.fullName.trim()) || v.fullName.includes('..')) errors.fullName = 'Please use letters only.';
  const mobile = cleanMobile(v.mobile);
  if (!DIAL_CODES.has(v.countryCode)) errors.mobile = 'Please choose your country code.';
  else if (v.countryCode === '+91' ? !/^[6-9]\d{9}$/.test(mobile) : !/^\d{6,14}$/.test(mobile)) {
    errors.mobile = v.countryCode === '+91' ? 'Please enter a 10-digit Indian mobile number.' : 'Please enter your mobile number, digits only.';
  }
  const email = v.email.length > 120 ? 'format' : checkBusinessEmail(v.email);
  if (email === 'format') errors.email = 'Please enter a valid email address.';
  if (email === 'blocked') errors.email = 'Please use your business email address.';
  if (!v.company.trim()) errors.company = 'Please enter your company name.';
  else if (v.company.length > 120) errors.company = 'Please shorten the company name.';
  else if (/[\u0000-\u001f\u007f<>]/.test(v.company)) errors.company = 'Please remove special characters from the company name.';
  if (!DEPARTMENTS.includes(v.department)) errors.department = 'Please choose your department.';
  if (!LEVELS.includes(v.level)) errors.level = 'Please choose your level.';
  if (v.consent !== true) errors.consent = 'Please tick the box so we can contact you.';
  return errors;
}

export const normaliseApplication = (v: Application): Application => ({
  ...v, fullName: v.fullName.trim(), mobile: cleanMobile(v.mobile), email: normaliseEmail(v.email), company: v.company.trim(),
});
