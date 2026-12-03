import Image from 'next/image';
import Link from 'next/link';
import { SplitWords } from './SectionHeader';
import { ROUTES } from '../data/siteData';

/**
 * Opening band of every inner page: breadcrumb, large page title, lead text and an
 * optional photograph or aside. It is dark so the transparent header reads over it.
 */
export default function PageHero({ crumb, index, title, lead, image, children }) {
  return (
    <section className={`page-hero${image ? ' page-hero--media' : ''}`} aria-labelledby="page-title">
      {image && (
        <div className="page-hero-media" aria-hidden="true">
          <Image sizes="100vw" preload src={image.src} alt="" width={image.width} height={image.height} />
        </div>
      )}

      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href={ROUTES.home}>Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>

        <h1 className="page-title split" id="page-title">
          <SplitWords text={title} />
        </h1>

        {(lead || children) && (
          <div className="page-hero-foot">
            {lead && <p className="page-lead reveal">{lead}</p>}
            {children && <div className="page-hero-aside reveal">{children}</div>}
          </div>
        )}
      </div>

      {index && (
        <span className="page-hero-index" aria-hidden="true">
          {index}
        </span>
      )}
    </section>
  );
}
