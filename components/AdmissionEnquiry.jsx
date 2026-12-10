'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useQueryParams } from '../lib/useQueryParams';
import { AlertCircle, ArrowRight, Check, Clock, Info, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ACADEMY, COURSES, COURSE_OPTIONS, mailLink, telLink, whatsappLink } from '../data/siteData';
import { normalisePhone, validateEnquiry } from '../lib/validation';
import { submitEnquiry } from '../lib/submitEnquiry';

const EMPTY_FORM = { name: '', phone: '', course: '', message: '', privacyConsent: false, adultDeclaration: false };

/**
 * Admission enquiry form with the academy's direct contact details beside it.
 *
 * A course page can link here with ?course=<dropdown option>&from=<course id>; the
 * class is then preselected and the message prefilled. Both values are checked
 * against the published lists before they are used.
 */
export default function AdmissionEnquiry() {
  const [params] = useQueryParams();
  const courseParam = params.get('course');
  const preselected = COURSE_OPTIONS.includes(courseParam) ? courseParam : null;
  const source = COURSES.find((item) => item.id === params.get('from')) ?? null;

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const submitting = useRef(false);

  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const courseRef = useRef(null);
  const privacyRef = useRef(null);
  const adultRef = useRef(null);

  // Arriving from a course: preselect the class and prefill the message.
  useEffect(() => {
    if (!preselected) return undefined;
    setForm((previous) => ({
      ...previous,
      course: preselected,
      message: source ? `Interested in: ${source.title}. Please share batch details.` : previous.message,
    }));
    setErrors((previous) => ({ ...previous, course: undefined }));
    setSubmitted(null);
    const timer = window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500);
    return () => window.clearTimeout(timer);
  }, [preselected, source]);

  const updateField = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (attempted) setErrors(validateEnquiry(next));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    const found = validateEnquiry(form);
    setAttempted(true);
    setErrors(found);

    if (found.name) {
      nameRef.current?.focus();
      return;
    }
    if (found.phone) {
      phoneRef.current?.focus();
      return;
    }
    if (found.course) {
      courseRef.current?.focus();
      return;
    }
    if (found.privacyConsent || found.adultDeclaration) {
      (found.privacyConsent ? privacyRef : adultRef).current?.focus();
      return;
    }
    if (Object.keys(found).length) return;

    submitting.current = true;
    setSending(true);
    setSendError('');
    try {
      const receipt = await submitEnquiry('admission', form);
      setSubmitted({ name: form.name.trim(), course: form.course, phone: form.phone, emailSent: receipt.emailSent });
    } catch (error) {
      setSendError(error.message);
      if (error.fields) {
        setErrors(error.fields);
        const refs = { name: nameRef, phone: phoneRef, course: courseRef, privacyConsent: privacyRef, adultDeclaration: adultRef };
        window.setTimeout(() => refs[Object.keys(error.fields)[0]]?.current?.focus(), 0);
      }
    } finally {
      submitting.current = false;
      setSending(false);
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setAttempted(false);
    setSubmitted(null);
    setSendError('');
  };

  return (
    <section id="enquiry-form" className="section section--white" aria-label="Admission enquiry form">
      <div className="container">
        <div className="enquire-grid">
          <aside className="enquire-aside reveal">
            <p className="eyebrow eyebrow--light">Direct contact</p>
            <h2 className="h2">Prefer to speak to the academy?</h2>
            <p className="lead">Call or message the academy directly, or visit the campus during office hours.</p>

            <ul className="aside-list">
              <li className="aside-item">
                <span className="aside-icon">
                  <Phone size={20} aria-hidden="true" />
                </span>
                <div>
                  <span>Direct helpline</span>
                  <a className="aside-link" href={telLink}>
                    <strong>{ACADEMY.phoneDisplay}</strong>
                  </a>
                </div>
              </li>
              <li className="aside-item">
                <span className="aside-icon">
                  <Mail size={20} aria-hidden="true" />
                </span>
                <div>
                  <span>Email the academy</span>
                  <a className="aside-link" href={mailLink}>
                    <strong>{ACADEMY.email}</strong>
                  </a>
                </div>
              </li>
              <li className="aside-item">
                <span className="aside-icon">
                  <Clock size={20} aria-hidden="true" />
                </span>
                <div>
                  <span>Office &amp; batch hours</span>
                  <strong>
                    Mon – Sat: {ACADEMY.hours[0].value}
                    <br />
                    Sunday: {ACADEMY.hours[1].value}
                  </strong>
                </div>
              </li>
              <li className="aside-item">
                <span className="aside-icon">
                  <MapPin size={20} aria-hidden="true" />
                </span>
                <div>
                  <span>Institute address</span>
                  <strong>{ACADEMY.address.full}</strong>
                </div>
              </li>
            </ul>

            <div className="aside-actions">
              <a href={telLink} className="btn btn--lime">
                <Phone size={18} aria-hidden="true" /> Call Now
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-light">
                <MessageCircle size={18} aria-hidden="true" /> WhatsApp Us
              </a>
            </div>
          </aside>

          <div className="enquire-form-card reveal">
            {submitted ? (
              <div className="form-success" role="status" aria-live="polite">
                <span className="success-badge">
                  <Check size={30} strokeWidth={2.4} aria-hidden="true" />
                </span>
                <h2 className="success-title">Thank you, {submitted.name}.</h2>
                <p>
                  Your enquiry for <strong>{submitted.course}</strong> has been {submitted.emailSent === false ? 'received by' : 'emailed to'} the academy for the mobile
                  number <strong>+91 {submitted.phone}</strong>.
                </p>
                <p>
                  {submitted.emailSent === false ? 'Your enquiry is saved in the academy inbox.' : <>The enquiry has been sent to <strong>{ACADEMY.email}</strong>.</>} The academy can contact you on the mobile number provided.
                </p>
                <div className="success-actions">
                  <a href={telLink} className="btn btn--primary">
                    <Phone size={18} aria-hidden="true" /> Call the academy
                  </a>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                    <MessageCircle size={18} aria-hidden="true" /> WhatsApp the academy
                  </a>
                  <button type="button" className="btn btn--ghost" onClick={resetForm}>
                    Submit another enquiry
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="form-head">
                  <h2 className="form-title">Admission Enquiry Form</h2>
                  <p>Share the student&apos;s details and preferred course to begin your enquiry.</p>
                </div>

                {preselected && source && (
                  <p className="prefill-note">
                    <Info size={18} aria-hidden="true" />
                    <span>
                      Enquiring about <strong>{source.title}</strong>. The class is preselected below; change it if
                      you need a different batch.
                    </span>
                  </p>
                )}

                <form className="form" onSubmit={handleSubmit} aria-busy={sending} noValidate>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="student-name" className="field-label">
                        Student Full Name{' '}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="student-name"
                        ref={nameRef}
                        className="field-control"
                        disabled={sending}
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="e.g. Aarav Sharma"
                        value={form.name}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'name-error' : undefined}
                        onChange={(event) => updateField('name', event.target.value)}
                      />
                      {errors.name && (
                        <p id="name-error" className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="field">
                      <label htmlFor="phone-number" className="field-label">
                        Parent / Student Mobile Number{' '}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <div className="phone-field">
                        <span className="phone-prefix" aria-hidden="true">
                          +91
                        </span>
                        <input
                          id="phone-number"
                          ref={phoneRef}
                          className="field-control"
                        disabled={sending}
                          type="tel"
                          inputMode="numeric"
                          name="phone"
                          autoComplete="tel-national"
                          placeholder="10-digit mobile number"
                          value={form.phone}
                          required
                          aria-required="true"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                          onChange={(event) => updateField('phone', normalisePhone(event.target.value))}
                        />
                      </div>
                      {errors.phone ? (
                        <p id="phone-error" className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          {errors.phone}
                        </p>
                      ) : (
                        <p id="phone-hint" className="field-hint">
                          Enter 10 digits. Numbers begin with 6, 7, 8 or 9.
                        </p>
                      )}
                    </div>

                    <div className="field form-span">
                      <label htmlFor="course" className="field-label">
                        Select Class / Target Course{' '}
                        <span className="req" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <select
                        id="course"
                        ref={courseRef}
                        className="field-control"
                        disabled={sending}
                        name="course"
                        value={form.course}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(errors.course)}
                        aria-describedby={errors.course ? 'course-error' : undefined}
                        onChange={(event) => updateField('course', event.target.value)}
                      >
                        <option value="">Choose a class or course</option>
                        {COURSE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.course && (
                        <p id="course-error" className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          {errors.course}
                        </p>
                      )}
                    </div>

                    <div className="field form-span">
                      <label htmlFor="student-message" className="field-label">
                        Message / Specific Query (Optional)
                      </label>
                      <textarea
                        id="student-message"
                        className="field-control"
                        disabled={sending}
                        name="message"
                        rows={4}
                        maxLength={600}
                        placeholder="Mention current school, preferred batch timing, or any specific query."
                        value={form.message}
                        onChange={(event) => updateField('message', event.target.value)}
                      />
                    </div>
                  </div>

                  <div className="enquiry-consent">
                    <p className="field-hint" id="adult-enquiry-hint">Under 18? Please ask your parent or lawful guardian to submit using their own contact number. These declarations do not verify parental identity.</p>
                    <div>
                      <label className="consent-label" htmlFor="privacy-consent">
                        <input id="privacy-consent" ref={privacyRef} type="checkbox" name="privacyConsent" required disabled={sending}
                          checked={form.privacyConsent} aria-invalid={Boolean(errors.privacyConsent)}
                          aria-describedby={errors.privacyConsent ? 'privacy-consent-error' : undefined}
                          onChange={(event) => updateField('privacyConsent', event.target.checked)} />
                        <span>I acknowledge that my information will be used by Vijay Academy to respond to my enquiry and provide admission-related information. I have read and understood the <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.</span>
                      </label>
                      {errors.privacyConsent && <p id="privacy-consent-error" className="field-error" role="alert">{errors.privacyConsent}</p>}
                    </div>
                    <div>
                      <label className="consent-label" htmlFor="adult-declaration">
                        <input id="adult-declaration" ref={adultRef} type="checkbox" name="adultDeclaration" required disabled={sending}
                          checked={form.adultDeclaration} aria-invalid={Boolean(errors.adultDeclaration)}
                          aria-describedby={`adult-enquiry-hint${errors.adultDeclaration ? ' adult-declaration-error' : ''}`}
                          onChange={(event) => updateField('adultDeclaration', event.target.checked)} />
                        <span>I am 18 or older and am either the student making this enquiry or the student’s parent or lawful guardian. For a child’s enquiry, I authorise use of their details for this purpose and have provided my own contact number.</span>
                      </label>
                      {errors.adultDeclaration && <p id="adult-declaration-error" className="field-error" role="alert">{errors.adultDeclaration}</p>}
                    </div>
                  </div>
                  {sendError && <p className="field-error" role="alert">{sendError} <a href={mailLink}>Email the academy</a></p>}
                  <div className="form-foot">
                    <p className="form-note">
                      Fields marked <span className="req">*</span> are required. Your enquiry will be emailed directly to {ACADEMY.email}.
                    </p>
                    <button type="submit" className="btn btn--primary" disabled={sending}>
                      {sending ? 'Sending…' : 'Submit Admission Enquiry'} <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
