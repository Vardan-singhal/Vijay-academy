'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '../data/siteData';

/** Floating WhatsApp action that appears once the visitor has scrolled into the page. */
export default function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className={`fab-whatsapp${visible ? ' is-visible' : ''}`}
      aria-label="Chat with Vijay Academy on WhatsApp"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <MessageCircle size={24} strokeWidth={2} aria-hidden="true" />
      <span>WhatsApp Us</span>
    </a>
  );
}
