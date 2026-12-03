import { Mail, MessageCircle, Phone } from 'lucide-react';
import { ACADEMY, mailLink, telLink, whatsappLink } from '../data/siteData';
import ContactForm from './ContactForm';

/** Direct contact details and the message form (Contact page). */
export default function Contact() {
  return (
    <section className="section section--ivory" aria-label="Contact details and message form">
      <div className="container contact-grid">
        <div className="contact-main">
          <p className="eyebrow reveal">Direct helpline</p>

          <a className="contact-phone reveal" href={telLink}>
            <Phone size={28} strokeWidth={2} aria-hidden="true" />
            {ACADEMY.phoneDisplay}
          </a>

          <p className="contact-whatsapp reveal">
            <MessageCircle size={18} aria-hidden="true" />
            <span>
              Prefer to message?{' '}
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                Start a WhatsApp enquiry
              </a>
            </span>
          </p>

          <p className="contact-whatsapp reveal">
            <Mail size={18} aria-hidden="true" />
            <a href={mailLink}>{ACADEMY.email}</a>
          </p>

          <div className="hours-block reveal">
            <h2 className="eyebrow">Office &amp; Batch Hours</h2>
            <dl className="dl-grid">
              {ACADEMY.hours.map((hour) => (
                <div className="dl-row" key={hour.label}>
                  <dt>{hour.label}</dt>
                  <dd>{hour.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
