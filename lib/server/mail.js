import 'server-only';
import nodemailer from 'nodemailer';
import { ACADEMY } from '../../data/siteData';
import { contactMessage } from '../contact';

/** Credentials are read at request time and never imported by client components. */
export async function sendEnquiryEmail(type, fields) {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const user = process.env.SMTP_USER?.trim();
  const rawPassword = process.env.SMTP_PASS;
  const password = host === 'smtp.gmail.com' ? rawPassword?.replace(/\s/g, '') : rawPassword;
  const port = Number(process.env.SMTP_PORT || 465);
  const from = process.env.SMTP_FROM?.trim() || user;
  if (!user || !password || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error('Email delivery is not configured.');
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }

  const transport = nodemailer.createTransport({
    host, port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    requireTLS: true,
    auth: { user, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const contact = type === 'contact';
  const text = contact ? contactMessage(fields) : [
    'New admission enquiry from the Vijay Academy website', '',
    `Student name: ${fields.name}`, `Mobile: +91 ${fields.phone}`,
    `Course: ${fields.course}`, '', `Message: ${fields.message || 'Not provided'}`,
  ].join('\n');

  const info = await transport.sendMail({
    from: { name: ACADEMY.shortName, address: from },
    to: ACADEMY.email,
    ...(contact ? { replyTo: { name: fields.name, address: fields.email } } : {}),
    subject: contact ? `[Website Contact] ${fields.name}` : `[Admission Enquiry] ${fields.course} — ${fields.name}`,
    text,
    headers: { 'Auto-Submitted': 'auto-generated' },
  });
  if (!info.accepted?.some(address => String(address).toLowerCase() === ACADEMY.email.toLowerCase())) {
    const error = new Error('The recipient was not accepted by the mail server.');
    error.code = 'RECIPIENT_REJECTED';
    throw error;
  }
}
