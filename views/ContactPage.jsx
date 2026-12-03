import { MessageCircle, Phone } from 'lucide-react';
import PageHero from '../components/PageHero';
import Contact from '../components/Contact';
import ContactMessage from '../components/ContactMessage';
import CtaBand from '../components/CtaBand';
import { telLink, whatsappLink } from '../data/siteData';

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumb="Contact"
        index="06"
        title="Visit us in Hoshiarpur, Punjab"
        lead="Reach the academy directly by phone or WhatsApp, or visit our campus during office and batch hours."
      >
        <a href={telLink} className="btn btn--lime">
          <Phone size={18} aria-hidden="true" /> Call Now
        </a>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-light">
          <MessageCircle size={18} aria-hidden="true" /> WhatsApp Us
        </a>
      </PageHero>
      <Contact />
      <ContactMessage />
      <CtaBand />
    </>
  );
}
