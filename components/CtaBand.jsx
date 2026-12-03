import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { ACADEMY, ROUTES, telLink, whatsappLink } from '../data/siteData';

/** Closing call to action shared by the pages: enquire, call or WhatsApp. */
export default function CtaBand() {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container cta-inner">
        <div>
          <p className="eyebrow reveal">Admissions Open · {ACADEMY.session}</p>
          <h2 className="cta-title reveal" id="cta-title">
            Start Your Academic Journey Today
          </h2>
        </div>

        <div className="reveal">
          <p className="cta-note">
            Fill out the admission enquiry form for a free counseling session or visit our Hoshiarpur campus.
          </p>
          <div className="cta-actions">
            <Link href={ROUTES.admissions} className="btn btn--primary">
              Enquire for Admission <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href={telLink} className="btn btn--ghost">
              <Phone size={18} aria-hidden="true" /> {ACADEMY.phoneDisplay}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
