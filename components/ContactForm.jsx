'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Check } from 'lucide-react';
import { ACADEMY, mailLink } from '../data/siteData';
import { normalisePhone } from '../lib/validation';
import { validateContact } from '../lib/contact';
import { submitEnquiry } from '../lib/submitEnquiry';

const EMPTY = { name: '', email: '', phone: '', message: '' };
const FIELDS = [
  { key: 'name', label: 'Your name', type: 'text', autoComplete: 'name', maxLength: 100, required: true },
  { key: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 254, required: true },
  { key: 'phone', label: 'Mobile number (optional)', type: 'tel', autoComplete: 'tel-national' },
  { key: 'message', label: 'Your message', required: true, maxLength: 2000 },
];

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const submitting = useRef(false);
  const nameRef = useRef(null);

  const update = (key, value) => {
    const next = { ...form, [key]: key === 'phone' ? normalisePhone(value) : value };
    setForm(next);
    if (attempted) setErrors(validateContact(next));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    const formElement = event.currentTarget;
    const found = validateContact(form);
    setErrors(found);
    setAttempted(true);
    const first = Object.keys(found)[0];
    if (first) { formElement.elements.namedItem(first)?.focus(); return; }
    submitting.current = true;
    setSending(true);
    setSendError('');
    try {
      const receipt = await submitEnquiry('contact', form);
      setSubmitted(receipt);
    } catch (error) {
      setSendError(error.message);
      if (error.fields) {
        setErrors(error.fields);
        window.setTimeout(() => formElement.elements.namedItem(Object.keys(error.fields)[0])?.focus(), 0);
      }
    } finally {
      submitting.current = false;
      setSending(false);
    }
  };

  const reset = () => {
    setForm(EMPTY);
    setErrors({});
    setAttempted(false);
    setSubmitted(false);
    setSendError('');
  };

  return (
    <div className="enquire-form-card reveal">
      {submitted ? (
        <div className="form-success" role="status" aria-live="polite">
          <span className="success-badge"><Check size={30} aria-hidden="true" /></span>
          <h2 className="success-title">Thank you for contacting us.</h2>
          <p>{submitted.emailSent === false ? 'Your message has been received in the academy inbox. The academy can reply using the email address you provided.' : `Your message has been emailed to ${ACADEMY.email}. The academy can reply using the email address you provided.`}</p>
          <div className="success-actions">
            <button className="btn btn--ghost" type="button" onClick={reset}>Write another message</button>
          </div>
        </div>
      ) : (
        <>
          <div className="form-head">
            <h2 className="form-title" id="contact-form-title">Send us a message</h2>
            <p>Ask about classes, batches or visiting the academy. We’re here to help.</p>
          </div>
          <form className="form" aria-labelledby="contact-form-title" aria-busy={sending} onSubmit={submit} noValidate>
            <div className="form-grid">
              {FIELDS.map(({ key, label, required, ...inputProps }) => {
                const Tag = key === 'message' ? 'textarea' : 'input';
                return (
                  <div className={`field${key === 'message' ? ' form-span' : ''}`} key={key}>
                    <label className="field-label" htmlFor={`contact-${key}`}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
                    <Tag {...inputProps} id={`contact-${key}`} name={key} ref={key === 'name' ? nameRef : undefined} className="field-control" value={form[key]} disabled={sending} required={required} rows={key === 'message' ? 5 : undefined} inputMode={key === 'phone' ? 'numeric' : undefined} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `contact-${key}-error` : undefined} onChange={(event) => update(key, event.target.value)} />
                    {errors[key] && <p className="field-error" role="alert" id={`contact-${key}-error`}><AlertCircle size={16} aria-hidden="true" />{errors[key]}</p>}
                  </div>
                );
              })}
            </div>
            <p className="contact-privacy field-hint">We use these details to respond to your message. Read our <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>. For a student under 18, a parent or lawful guardian should submit using their own contact details.</p>
            {sendError && <p className="field-error" role="alert">{sendError} <a href={mailLink}>Email the academy</a></p>}
            <div className="form-foot">
              <p className="form-note">Your message will be emailed directly to {ACADEMY.email}.</p>
              <button className="btn btn--primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
