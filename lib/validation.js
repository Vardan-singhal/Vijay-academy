export const NAME_MIN_LENGTH = 2;

/** Indian mobile numbers: exactly 10 digits, starting with 6, 7, 8 or 9. */
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Keeps only the 10-digit mobile number as it is typed or pasted.
 * A pasted country code ("+91 98729 75579") or a leading zero is dropped.
 */
export function normalisePhone(raw = '') {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
}

/**
 * Validates the admission enquiry form.
 * Returns an object keyed by field name; an empty object means valid.
 */
export function validateEnquiry({ name = '', phone = '', course = '', privacyConsent, adultDeclaration } = {}) {
  const errors = {};

  if (name.trim().length < NAME_MIN_LENGTH) {
    errors.name = "Please enter the student's full name (at least 2 characters).";
  }

  if (!INDIAN_MOBILE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
  }

  if (!course) {
    errors.course = 'Please select a class or target course.';
  }

  if (privacyConsent !== true) {
    errors.privacyConsent = 'Please read the Privacy Policy and acknowledge how your enquiry information will be used.';
  }
  if (adultDeclaration !== true) {
    errors.adultDeclaration = 'An adult student or the student’s adult parent or lawful guardian must submit this enquiry.';
  }

  return errors;
}
