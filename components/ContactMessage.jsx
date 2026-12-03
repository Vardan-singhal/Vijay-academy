import { ArrowUpRight } from 'lucide-react';
import { ACADEMY, directionsLink, mapEmbedLink } from '../data/siteData';

export default function ContactMessage() {
  return (
    <section className="section section--white contact-message" aria-label="Campus map">
      <div className="container contact-message-grid">
        <div className="contact-map reveal">
          <p className="eyebrow">Find our campus</p>
          <h2 className="h2">Come visit us in Hoshiarpur.</h2>
          <p>{ACADEMY.address.full}</p>
          <iframe title="Google Maps location of Vijay Academy, Hoshiarpur" src={mapEmbedLink} width="640" height="420" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          <a className="btn btn--primary" href={directionsLink} target="_blank" rel="noopener noreferrer">Open in Google Maps <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
