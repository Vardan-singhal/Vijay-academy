import Image from 'next/image';

/** Supplied academy logo, shared by public and admin branding. */
export default function BrandMark({ className = '' }) {
  return (
    <span className={`brand-mark brand-mark--logo ${className}`.trim()} aria-hidden="true">
      <Image src="/images/Logo.png" alt="" width={56} height={56} sizes="56px" />
    </span>
  );
}
