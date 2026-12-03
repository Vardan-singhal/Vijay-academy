import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import { ROUTES } from '../data/siteData';

export default function NotFoundPage() {
  return (
    <PageHero
      crumb="Page not found"
      index="404"
      title="This page could not be found."
      lead="The link may be out of date. Use the menu above, or continue from one of these pages."
    >
      <Link href={ROUTES.home} className="btn btn--lime">
        Home page <ArrowRight size={18} aria-hidden="true" />
      </Link>
      <Link href={ROUTES.programmes} className="btn btn--ghost-light">
        Academic Programmes
      </Link>
      <Link href={ROUTES.contact} className="btn btn--ghost-light">
        Contact
      </Link>
    </PageHero>
  );
}
