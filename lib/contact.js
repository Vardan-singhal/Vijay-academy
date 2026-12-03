import { INDIAN_MOBILE_REGEX, NAME_MIN_LENGTH } from './validation';

export function validateContact({ name = '', email = '', phone = '', message = '' } = {}) {
  const errors = {};
  if (name.trim().length < NAME_MIN_LENGTH) errors.name = 'Please enter your name (at least 2 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Please enter a valid email address.';
  if (phone && !INDIAN_MOBILE_REGEX.test(phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (!message.trim()) errors.message = 'Please enter your message.';
  return errors;
}

export function contactMessage({ name, email, phone, message }) {
  return `Hello Vijay Academy,\n\n${message.trim()}\n\nName: ${name.trim()}\nEmail: ${email.trim()}${phone ? `\nMobile: +91 ${phone}` : ''}`;
}

