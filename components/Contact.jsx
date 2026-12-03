import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ACADEMY, directionsLink, mailLink, telLink, whatsappLink } from '../data/siteData';

/** Phone, WhatsApp, office hours and the campus address (Contact page). */
export default function Contact() {
  return (
    <section className="section section--ivory" aria-label="Contact details and campus address">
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

        <div className="campus-card reveal">
          <span className="campus-pin">
            <MapPin size={28} strokeWidth={1.8} aria-hidden="true" />
          </span>

          <div>
            <p className="eyebrow eyebrow--light">Campus location</p>
            <h2 className="campus-title">Prof. Dilpreet Walia&apos;s Vijay Academy</h2>
          </div>

          <address className="campus-address">
            {ACADEMY.address.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>

          <div className="campus-actions">
            <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="btn btn--lime btn--block">
              Get directions <ArrowRight size={18} aria-hidden="true" />
            </a>
            <p>Directions open in Google Maps and search for the academy&apos;s address.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
