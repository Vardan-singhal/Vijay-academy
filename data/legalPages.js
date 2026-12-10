// Review this date when the wording or the site's data practices change.
export const LEGAL_UPDATED = '2026-12-10';
export const LEGAL_ROUTES = { privacy: '/privacy-policy', terms: '/terms-and-conditions' };
export const LEGAL_META = {
  privacy: {
    title: 'Privacy Policy',
    description: 'Learn how Vijay Academy collects, uses and protects personal information submitted through its website and admission enquiry forms.',
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Read the terms and conditions governing the use of the official Vijay Academy website and its educational information.',
  },
};

export const PRIVACY_SECTIONS = [
  {
    id: 'introduction', title: 'Introduction',
    paragraphs: [
      "This policy explains how Prof. Dilpreet Walia's Vijay Academy, Hoshiarpur, Punjab (the academy, we or us) handles personal information submitted through this website. It covers website enquiries and related follow-up. It does not describe all records that may be collected separately during enrolment or on campus.",
      'India’s Digital Personal Data Protection Act, 2023 and Digital Personal Data Protection Rules, 2025 have phased commencement. The Rules provide an eighteen-month transition from publication for core provisions on notice, safeguards, children and individual rights. Those core requirements are not yet operative as of this policy’s last-updated date. Statutory obligations and rights apply as their relevant provisions commence, subject to applicable exceptions; this policy does not claim certification or full DPDP compliance.',
    ],
  },
  {
    id: 'information-collected', title: 'Information We Collect',
    paragraphs: ['We collect the information you enter in the following forms. Please provide only what is necessary for your enquiry.'],
    items: [
      'Admission enquiry: student’s full name, parent/student mobile number, selected class or target course, and an optional message. This form does not request an email address.',
      'Contact form: your name, email address and message, with an optional mobile number.',
      'Admission form acknowledgements: confirmation of the enquiry purpose and that the person submitting is an adult student or the student’s adult parent/lawful guardian. These declarations are checked before submission is accepted; they are not identity verification.',
      'Technical information: the enquiry endpoint uses a client IP address supplied by the hosting proxy, when available, for a temporary submission rate limit. Hosting and third-party services may process connection information such as IP address and browser/request details; their logging and retention depend on the service configuration.',
    ],
  },
  {
    id: 'use-of-information', title: 'How We Use Your Information',
    paragraphs: [
      'We use enquiry information to respond to admission and contact requests, explain courses and batch options, communicate with students and parents, and provide counselling and admission-related assistance. A selected course helps the academy direct your enquiry to the relevant programme.',
      'Your phone number supports callbacks and your contact-form email supports replies. The website also checks submissions for validity and limits repeated requests to reduce abuse. The admission acknowledgement concerns enquiry follow-up; it is not permission for unrelated advertising.',
    ],
  },
  {
    id: 'sharing', title: 'Information Sharing and Disclosure',
    paragraphs: [
      'Enquiries are sent to the academy’s published email inbox. When a database is configured, the submission is also saved in the academy’s inbox for access by authenticated academy administrators. Email, database and hosting providers process information as needed to operate these services.',
      'Information may also be disclosed where required by applicable law, a lawful request or to address misuse and protect legal rights. External services you choose to use, and the embedded map, handle information under their own policies. Provider processing may involve locations outside India; this policy does not promise India-only storage.',
    ],
  },
  {
    id: 'storage-security', title: 'Data Storage and Security',
    paragraphs: [
      'Submitted details pass through the website’s enquiry endpoint to the academy’s email service and, when configured, its database. The admin inbox requires an authenticated administrator session. Form validation and submission rate limits are present in the website.',
      'No internet transmission or storage system is free from risk. This policy does not assert encryption at rest, independent security certifications or an absolute security guarantee. Do not include passwords, payment details, Aadhaar numbers, identity documents or sensitive medical information in an enquiry.',
    ],
  },
  {
    id: 'retention', title: 'Data Retention',
    paragraphs: [
      'Enquiries may remain in the academy’s email inbox and configured database after follow-up. A fixed retention period and automatic deletion schedule have not been confirmed. The academy must determine retention by reference to the enquiry purpose, applicable record-keeping duties and any legal need to retain a record.',
      'You can request deletion using the contact details below. Deletion is subject to applicable law and any justified retention requirement; removal from one system does not automatically remove copies held in email, backups or service-provider systems.',
    ],
  },
  {
    id: 'cookies-services', title: 'Cookies and Third-Party Services',
    paragraphs: [
      'The website’s current code does not include analytics or advertising tracking scripts. An essential session cookie is used for academy administrator sign-in; visitors do not need an account to send an enquiry. Fonts are served locally.',
      'The Contact page embeds Google Maps. When the map loads, your browser connects to Google, which may receive connection information and use cookies or similar technologies under its own policies. Browser settings can restrict third-party cookies, though some map features may be affected.',
      'WhatsApp, Facebook, Instagram, Google Maps directions and the developer credit are external links. Following them takes you to a separate service with its own privacy practices. WhatsApp messages are handled through WhatsApp rather than the website’s enquiry endpoint.',
    ],
  },
  {
    id: 'children', title: 'Children’s Personal Data',
    paragraphs: [
      'Many academy courses are for students under 18. If you are under 18, ask your parent or lawful guardian to submit an enquiry on your behalf using their own contact details. An adult student may submit their own enquiry. Parents should provide only the student details needed to discuss the course; the Contact form should likewise be used by a parent or lawful guardian for a child’s enquiry.',
      'The adult/guardian declaration is a self-declaration, not verifiable parental consent. Where applicable law requires verifiable parental consent, a checkbox alone is insufficient: the academy must establish the required parent/guardian verification before processing that child’s data, unless an applicable legal exception permits it. No online identity-verification process is provided by these forms.',
      'If you believe a child has submitted information without appropriate parental involvement, contact the academy to request review and removal where appropriate. Do not send identity documents through the enquiry forms.',
    ],
  },
  {
    id: 'rights-requests', title: 'User Rights and Data Requests',
    paragraphs: [
      'Contact the academy by email or telephone below to ask about your information, correct an error, request deletion, raise a privacy concern or withdraw permission for further enquiry follow-up. Include the name and contact detail used for the enquiry and describe your request; avoid sending unnecessary identity documents. The academy may need proportionate information to establish your authority to make the request.',
      'Withdrawing permission may prevent the academy from continuing the requested assistance. It does not undo processing already lawfully undertaken or override lawful retention duties. As the relevant DPDP provisions commence and apply, statutory rights include access to a summary of processing, correction and erasure, grievance redressal, and nomination. These rights remain subject to statutory conditions and exceptions.',
      'Raise a grievance with the academy first. Any further complaint to the Data Protection Board of India is subject to the relevant provisions being in force and the prescribed procedure. No dedicated privacy officer or guaranteed response period has been confirmed; use the academy contact below.',
    ],
  },
  {
    id: 'policy-updates', title: 'Updates to This Privacy Policy',
    paragraphs: ['This policy may be revised to reflect website changes, confirmed operating practices or applicable law. The date above identifies the latest revision. Material changes in processing may require a further notice or consent where applicable law requires it.'],
  },
  {
    id: 'contact', title: 'Contact Information',
    paragraphs: ['For a privacy enquiry or data request, contact Vijay Academy using the published details below. This is the academy’s contact address, not a representation of a separately verified registered office.'],
    contact: true,
  },
];

export const TERMS_SECTIONS = [
  { id: 'acceptance', title: 'Introduction and Acceptance of Terms', paragraphs: ['These terms govern your use of the official Vijay Academy website and its educational information. By using the website, you agree to these terms to the extent permitted by applicable law. If you do not agree, please stop using it. A parent or lawful guardian should handle enquiries for a student under 18.'] },
  { id: 'about', title: 'About Vijay Academy', paragraphs: ["Prof. Dilpreet Walia's Vijay Academy is an educational academy in Hoshiarpur, Punjab, offering coaching for Classes 9th–12th and preparation for NEET-UG, JEE and NDA written examinations. The website provides programme, faculty, results and contact information and enables enquiries."] },
  { id: 'website-usage', title: 'Website Usage', paragraphs: ['You may browse the website and use its enquiry forms for genuine educational and admission-related purposes. Do not attempt unauthorised access, disrupt services, introduce malicious code, send spam or use the website to harass others. Administrator access is restricted to authorised users.'] },
  { id: 'accuracy', title: 'Accuracy of Website Information', paragraphs: ['We aim to provide useful and accurate information, but typographical errors, outdated details and omissions can occur. Confirm important details directly with the academy before relying on them for an admission or travel decision. Please report errors using the contact details below.'] },
  { id: 'programmes', title: 'Academic Programmes and Course Information', paragraphs: ['Published courses, subjects, eligibility, batch timings, faculty and session details describe the academy’s offerings. Availability and arrangements may change. Confirm the course, teaching arrangements and schedule with the academy before enrolling. References to boards and examinations identify preparation areas and do not by themselves claim affiliation or endorsement by the examination authority.'] },
  { id: 'enquiries', title: 'Admission Enquiries', paragraphs: ['Submitting an admission enquiry requests information or a callback. It does not guarantee admission, reserve a seat or confirm seat availability. A website acknowledgement confirms receipt of an enquiry only. Provide accurate contact details so the academy can respond; do not submit information about someone else without authority.'] },
  { id: 'confirmation', title: 'Admission Confirmation', paragraphs: ['Admission is confirmed only through the academy’s separate admission process and direct confirmation, subject to the relevant eligibility and availability. Ask the academy for the applicable enrolment requirements and any commercial terms before making a commitment. These website terms do not set admission fees, payment, refund or cancellation policies.'] },
  { id: 'results', title: 'Academic Performance and Results Disclaimer', paragraphs: ['Past student results, scores, testimonials and achievements illustrate individual experiences. They do not guarantee future marks, ranks, examination qualification, selection or admission to another institution. Outcomes depend on factors including student effort, attendance, preparation and examination conditions.'] },
  { id: 'intellectual-property', title: 'Intellectual Property Rights', paragraphs: ['Website text, branding, photographs and other content belong to the academy or their respective rights holders. You may access the site for personal educational reference. Obtain appropriate permission before reproducing, distributing or commercially using protected material, except where permitted by law. Third-party names and marks remain the property of their owners.'] },
  { id: 'responsibilities', title: 'User Responsibilities', paragraphs: ['Provide truthful, relevant information and keep messages respectful. Do not impersonate another person, upload unlawful content or include unnecessary sensitive information. If you submit information for a child, you must be the child’s adult parent or lawful guardian. Review the Privacy Policy before submitting personal information.'] },
  { id: 'external-links', title: 'External Website Links', paragraphs: ['The website includes an embedded Google map and links to services such as WhatsApp, Facebook and Instagram. External services have their own terms and privacy policies. The academy does not control their availability, content or data practices. A link does not by itself endorse all content on that service.'] },
  { id: 'availability', title: 'Website Availability and Technical Errors', paragraphs: ['Access may be interrupted by maintenance, network failures or technical problems. Forms and email delivery may also fail. If you do not receive the expected acknowledgement or response, contact the academy directly. The website is not an emergency communication service.'] },
  { id: 'liability', title: 'Limitation of Liability', paragraphs: ['To the extent permitted by applicable law, the academy is not responsible for losses caused solely by external-service failures, interruptions beyond its reasonable control, or reliance on unconfirmed website details. Nothing in these terms excludes liability that cannot lawfully be excluded, excuses fraud or misrepresentation, or limits statutory consumer, student or data-protection rights.'] },
  { id: 'changes', title: 'Changes to Terms', paragraphs: ['The academy may update these terms to reflect changes to the website or applicable law. The last-updated date identifies the current version. Changes apply prospectively and do not retrospectively remove rights or alter separately agreed admission arrangements.'] },
  { id: 'governing-law', title: 'Governing Law and Jurisdiction', paragraphs: ['These terms are governed by the laws of India. Disputes may be brought before courts or other competent forums with jurisdiction under applicable law, including in Hoshiarpur, Punjab where appropriate. This does not restrict any right to approach a consumer forum, statutory authority or another competent forum available to you by law.'] },
  { id: 'contact', title: 'Contact Information', paragraphs: ['For questions about these terms, website information or admission enquiries, contact the academy using the published details below.'], contact: true },
];
