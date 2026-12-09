/**
 * ==========================================================================
 * Prof. Dilpreet Walia's Vijay Academy — Structured content data
 * ==========================================================================
 * Source of truth for academy information, courses, results and faculty.
 * Keep this file as the single place to update content, and connect these
 * exports to a backend / admin panel later without touching components.
 * ==========================================================================
 */

/* ---------- Academy & contact ---------- */

export const ACADEMY = {
  name: "Prof. Dilpreet Walia's Vijay Academy",
  shortName: 'Vijay Academy',
  founder: 'Prof. Dilpreet Walia',
  city: 'Hoshiarpur',
  state: 'Punjab',
  address: {
    lines: [
      '1st Floor, Ram Complex',
      'Above Dr. Lal Path Labs',
      'Near Civil Hospital',
      'Tulsi Nagar, Kamalpur',
      'Hoshiarpur, Punjab 146001',
    ],
    full: '1st Floor, Ram Complex, Above Dr. Lal Path Labs, Near Civil Hospital, Tulsi Nagar, Kamalpur, Hoshiarpur, Punjab 146001',
    postalCode: '146001',
  },
  phoneDisplay: '+91 9872975579',
  phoneTel: '+919872975579',
  email: 'vijayacademy7@gmail.com',
  whatsappNumber: '919872975579',
  whatsappMessage: 'Hello Vijay Academy, I would like to enquire about admissions.',
  session: '2026–27',
  hours: [
    { label: 'Monday – Saturday', value: '8:00 AM – 6:30 PM' },
    { label: 'Sunday', value: 'Weekly Test & Doubt Session' },
  ],
  mapsQuery:
    "Prof. Dilpreet Walia's Vijay Academy, 1st Floor, Ram Complex, Above Dr. Lal Path Labs, Near Civil Hospital, Tulsi Nagar, Kamalpur, Hoshiarpur, Punjab 146001",
};

/** Builds a WhatsApp click-to-chat link with a prefilled message. */
export const whatsappLink = (message = ACADEMY.whatsappMessage) =>
  `https://wa.me/${ACADEMY.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const telLink = `tel:${ACADEMY.phoneTel}`;
export const mailLink = `mailto:${ACADEMY.email}`;

export const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://www.facebook.com/share/19hLxLinHk/' },
  { name: 'Instagram', href: 'https://www.instagram.com/vijay_academy2016?gwpx=YnJnNHFmbjJpczkx' },
];

export const directionsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ACADEMY.mapsQuery,
)}`;

export const mapEmbedLink = `https://maps.google.com/maps?q=${encodeURIComponent(ACADEMY.mapsQuery)}&z=16&output=embed`;

/* ---------- Navigation ---------- */

/** Route path of every page. The routes are implemented in app/. */
export const ROUTES = {
  home: '/',
  about: '/about',
  programmes: '/programmes',
  results: '/results',
  faculty: '/faculty',
  admissions: '/admissions',
  contact: '/contact',
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', to: ROUTES.home },
  { id: 'about', label: 'About Academy', to: ROUTES.about },
  { id: 'programmes', label: 'Academic Programmes', to: ROUTES.programmes },
  { id: 'results', label: 'Results & Achievers', to: ROUTES.results },
  { id: 'faculty', label: 'Our Faculty', to: ROUTES.faculty },
  { id: 'contact', label: 'Contact', to: ROUTES.contact },
];

/**
 * Browser-tab title and meta description of every page.
 * A null title keeps the default site title from index.html (used by the home page).
 */
export const PAGE_META = {
  home: {
    title: null,
    description:
      "Prof. Dilpreet Walia's Vijay Academy, Hoshiarpur, Punjab: result-oriented coaching for Classes 9th–12th (Medical, Non-Medical & Commerce), NEET-UG, JEE Main & Advanced and NDA written exam. Admissions open for 2026–27.",
  },
  about: {
    title: 'About Academy',
    description:
      'Founded and led by Prof. Dilpreet Walia, Vijay Academy in Hoshiarpur combines conceptual clarity, structured practice and personalised mentorship in small batches, with smart classrooms, biometric attendance and CCTV security.',
  },
  programmes: {
    title: 'Academic Programmes',
    description:
      'Courses at Vijay Academy, Hoshiarpur: Class 9th & 10th Board Excellence, 11th & 12th Science and Commerce, NEET-UG, JEE Main & Advanced and NDA written exam coaching, with subjects, batch timings and eligibility.',
  },
  results: {
    title: 'Results & Achievers',
    description:
      'Star results of Vijay Academy, Hoshiarpur for 2025 and 2024: board toppers and NEET and JEE qualifiers, ranked by score.',
  },
  faculty: {
    title: 'Our Faculty',
    description:
      'Meet the PGT subject specialists of Vijay Academy, Hoshiarpur, led by founder and head mentor Prof. Dilpreet Walia.',
  },
  admissions: {
    title: 'Admission Enquiry',
    description:
      'Enquire about admission to Vijay Academy, Hoshiarpur for the 2026–27 session: Classes 9th–12th, NEET, JEE and NDA batches.',
  },
  contact: {
    title: 'Contact & Campus',
    description:
      `Contact Vijay Academy: ${ACADEMY.address.full}. Phone ${ACADEMY.phoneDisplay}. Email: ${ACADEMY.email}. Office and batch hours.`,
  },
  notFound: {
    title: 'Page not found',
    description: null,
  },
};

/* ---------- Hero ---------- */

export const HERO_HIGHLIGHTS = [
  { id: 'results', label: 'Result-Oriented Batches' },
  { id: 'smart', label: 'Digital Smart Classes' },
  { id: 'biometric', label: 'Biometric Attendance' },
  { id: 'cctv', label: '24x7 CCTV Surveillance' },
  { id: 'parents', label: 'Regular Parent-Teacher Engagement' },
];

/** Everything the academy coaches for, shown in the scrolling band below the hero. */
export const STREAMS = ['Classes 9th–12th', 'Medical', 'Non-Medical', 'Commerce', 'NEET', 'JEE', 'NDA'];

/* ---------- About ---------- */

export const ABOUT = {
  paragraphs: [
    'Founded and led by Prof. Dilpreet Walia, Vijay Academy in Hoshiarpur stands as a beacon of quality education. We believe every student has unique potential that flourishes when guided with conceptual clarity, structured practice, and consistent accountability.',
    'Unlike overcrowded coaching factories, we maintain optimal batch sizes so our PGT subject specialists can track each learner\u2019s progress, resolve doubts one-on-one, and keep parents informed through transparent performance reports.',
  ],
  focusAreas: [
    'Conceptual clarity',
    'Structured practice',
    'Consistent accountability',
    'Personalised mentorship',
    'Small batch sizes',
    'PGT subject specialists',
    'Individual doubt resolution',
    'Transparent student progress reports',
  ],
};

export const STATS = [
  { value: 10, suffix: '+', label: 'Years Academic Legacy' },
  { value: 96, suffix: '%+', label: 'Highest Board Score' },
  { value: 100, suffix: '%', label: 'Doubt Resolution' },
];

/* ---------- Infrastructure & learning environment ---------- */

export const INFRASTRUCTURE = [
  {
    id: 'smart',
    title: 'Smart Classrooms',
    description:
      'Interactive digital boards and 3D visual simulations make complex Physics, Chemistry, and Biology concepts effortless to grasp.',
    points: [
      'Interactive digital boards',
      '3D visual simulations',
      'Physics, Chemistry and Biology concept visualisation',
    ],
  },
  {
    id: 'biometric',
    title: 'Biometric Attendance',
    description:
      'Automated biometric check-ins with instant SMS/WhatsApp alerts ensure student punctuality and complete peace of mind for parents.',
    points: [
      'Automated biometric check-ins',
      'SMS/WhatsApp attendance alerts for parents',
    ],
  },
  {
    id: 'cctv',
    title: 'CCTV Surveillance',
    description:
      'Safe, disciplined, and air-conditioned learning campus monitored 24x7 under high-definition CCTV security.',
    points: [
      '24x7 high-definition CCTV security',
      'Safe and disciplined campus',
      'Air-conditioned learning environment',
    ],
  },
  {
    id: 'parent',
    title: 'Parent-Teacher Engagement',
    description:
      "Scheduled PTMs and weekly test scorecards keep guardians directly involved in their child's academic roadmap.",
    points: [
      'Scheduled PTMs',
      'Weekly test scorecards',
      'Transparent academic progress monitoring',
    ],
  },
];

/* ---------- Academic wings & courses ---------- */

export const WINGS = [
  {
    id: 'foundation',
    number: '01',
    name: 'Foundation Wing',
    range: 'Classes 9th & 10th',
    summary: 'CBSE, PSEB & ICSE Board Excellence in Science & English.',
  },
  {
    id: 'senior',
    number: '02',
    name: 'Senior Secondary',
    range: 'Classes 11th & 12th',
    summary: 'Medical (PCB), Non-Medical (PCM) & Commerce (Accounts, Eco, B.St).',
  },
  {
    id: 'competitive',
    number: '03',
    name: 'Competitive Entrance Wing',
    range: 'NEET · JEE · NDA',
    summary: 'Focused coaching for NEET-UG, JEE (Main & Adv), and NDA Written.',
  },
];

/**
 * enquiry: admission-form dropdown option each enquiry button preselects.
 * The `option` strings must match COURSE_OPTIONS exactly.
 */
export const COURSES = [
  {
    id: 'foundation-board-excellence',
    wing: 'foundation',
    classes: 'Classes 9th & 10th',
    title: 'Class 9th & 10th Board Excellence',
    subjects: ['Science (Physics, Chemistry and Biology)', 'English'],
    timings: '3:30 PM – 6:30 PM (Monday–Saturday)',
    eligibility: 'Students studying in Class 9th or 10th (CBSE/PSEB/ICSE)',
    highlights: ['NCERT line-by-line mastery', 'Weekly subjective tests', 'NTSE/Olympiad foundation'],
    enquiry: [
      { label: 'Enquire · Class 9th', option: 'Class 9th Foundation (CBSE / PSEB / ICSE)' },
      { label: 'Enquire · Class 10th', option: 'Class 10th Board Target Batch (CBSE / PSEB / ICSE)' },
    ],
  },
  {
    id: 'science-medical-non-medical',
    wing: 'senior',
    classes: 'Classes 11th & 12th',
    title: 'Science (Medical & Non-Medical)',
    subjects: ['Physics', 'Chemistry', 'Biology (PCB)', 'Mathematics (PCM)', 'English'],
    timings: '8:00 AM – 6:30 PM',
    eligibility: 'Class 10th passed students',
    highlights: ['Board numericals', 'Practical lab concepts', 'Step-by-step derivation practice'],
    enquiry: [
      { label: 'Enquire · Medical (PCB + NEET)', option: 'Class 11th / 12th Medical (PCB + NEET)' },
      { label: 'Enquire · Non-Medical (PCM + JEE + NDA)', option: 'Class 11th / 12th Non-Medical (PCM + JEE + NDA)' },
    ],
  },
  {
    id: 'commerce-stream',
    wing: 'senior',
    classes: 'Classes 11th & 12th',
    title: 'Commerce Stream',
    subjects: ['Accountancy', 'Economics', 'Business Studies', 'Applied Mathematics'],
    timings: '8:00 AM – 6:30 PM',
    eligibility: 'Class 10th passed students',
    highlights: ['Balance sheet case studies', 'CBSE, PSEB & ICSE sample paper drills', 'CUET foundation'],
    enquiry: [{ label: 'Enquire About This Batch', option: 'Class 11th / 12th Commerce' }],
  },
  {
    id: 'neet-ug',
    wing: 'competitive',
    classes: 'NEET-UG',
    title: 'NEET-UG Target & Integrated Batch',
    subjects: ['NCERT Biology (Botany and Zoology)', 'Physics', 'Chemistry'],
    timings: '8:00 AM – 6:30 PM',
    eligibility: 'Class 11th, 12th appearing or 12th passed (Medical)',
    highlights: ['720-marks NTA pattern OMR mock tests', 'Assertion-reason practice', 'Speed drills'],
    enquiry: [{ label: 'Enquire About This Batch', option: 'NEET-UG Target / Dropper Batch' }],
  },
  {
    id: 'jee-main-advanced',
    wing: 'competitive',
    classes: 'JEE Main & Advanced',
    title: 'JEE Main & Advanced',
    subjects: ['Advanced Physics', 'Organic, Inorganic and Physical Chemistry', 'Calculus and Algebra'],
    timings: '8:00 AM – 6:30 PM',
    eligibility: 'Class 11th, 12th appearing or 12th passed (Non-Medical)',
    highlights: ['Multi-concept problem solving', 'Previous Year Questions archives', 'CBT test analysis'],
    enquiry: [{ label: 'Enquire About This Batch', option: 'JEE Main & Advanced / Dropper Batch' }],
  },
  {
    id: 'nda-written',
    wing: 'competitive',
    classes: 'Defence Services',
    title: 'NDA Written Exam Coaching',
    subjects: ['NDA Mathematics', 'General Ability Test', 'English', 'General Knowledge', 'Science'],
    timings: '8:00 AM – 6:30 PM',
    eligibility: 'Class 11th/12th students and defence aspirants',
    highlights: ['Shortcut mathematical tricks', 'Current affairs capsules', 'SSB orientation'],
    enquiry: [{ label: 'Enquire About This Batch', option: 'NDA Written Exam Preparation' }],
  },
];

/* ---------- Student results (exact records, do not alter scores) ----------
 * numericScore is used only for descending sort order. Displayed values are
 * always the exact `scoreDisplay` text from the source records.
 */

export const RESULTS = [
  {
    id: 'r-2025-simranpreet',
    name: 'Simranpreet Kaur',
    year: '2025',
    stream: 'Class 10th',
    scoreDisplay: '98.4%',
    numericScore: 98.4,
    achievements: ['District Merit', '100/100 in Mathematics & Science'],
  },
  {
    id: 'r-2025-raghav',
    name: 'Raghav Mahajan',
    year: '2025',
    stream: 'Non-Medical / JEE',
    scoreDisplay: '99.12 %ile',
    numericScore: 99.12,
    achievements: ['JEE Main Qualifier', '97.6% in Class 12th CBSE'],
  },
  {
    id: 'r-2025-harleen',
    name: 'Harleen Gill',
    year: '2025',
    stream: 'Medical / NEET',
    scoreDisplay: '675 / 720',
    numericScore: 93.75,
    achievements: ['Government Medical College Seat', '97.2% in 12th Biology'],
  },
  {
    id: 'r-2025-aryan',
    name: 'Aryan Sharma',
    year: '2025',
    stream: 'Commerce',
    scoreDisplay: '97.8%',
    numericScore: 97.8,
    achievements: ['99/100 in Accountancy & Economics'],
  },
  {
    id: 'r-2024-navjot',
    name: 'Navjot Singh',
    year: '2024',
    stream: 'Non-Medical / JEE',
    scoreDisplay: '98.65 %ile',
    numericScore: 98.65,
    achievements: ['NIT Jalandhar CSE', '96.8% in 12th Boards'],
  },
  {
    id: 'r-2024-mehakpreet',
    name: 'Mehakpreet Kaur',
    year: '2024',
    stream: 'Medical / NEET',
    scoreDisplay: '662 / 720',
    numericScore: 91.94,
    achievements: ['355/360 in NEET Biology', '96.4% in 12th'],
  },
  {
    id: 'r-2024-karanvir',
    name: 'Karanvir Saini',
    year: '2024',
    stream: 'Class 10th',
    scoreDisplay: '97.6%',
    numericScore: 97.6,
    achievements: ['School Topper', '99 in Science'],
  },
  {
    id: 'r-2024-ananya',
    name: 'Ananya Verma',
    year: '2024',
    stream: 'Commerce',
    scoreDisplay: '96.8%',
    numericScore: 96.8,
    achievements: ['98/100 in Business Studies & Accounts'],
  },
];

export const RESULT_YEARS = [
  { value: 'all', label: 'All Academic Years' },
  { value: '2025', label: 'Session 2025' },
  { value: '2024', label: 'Session 2024' },
];

export const RESULT_STREAMS = [
  { value: 'all', label: 'All Streams / Exams' },
  { value: 'Medical / NEET', label: 'Medical / NEET' },
  { value: 'Non-Medical / JEE', label: 'Non-Medical / JEE' },
  { value: 'Commerce', label: 'Commerce' },
  { value: 'Class 10th', label: 'Class 10th Boards' },
];

/* ---------- Faculty ---------- */

/**
 * The director's supplied portrait is used below. Other faculty retain branded
 * placeholders until their authorised portraits are supplied.
 */
export const FACULTY = [
  {
    id: 'dilpreet-walia',
    name: 'Prof. Dilpreet Walia',
    role: 'Founder, Director & Head Mentor',
    subject: 'Academic Mentorship & Core Sciences',
    qualification: 'M.Sc., B.Ed. – Senior Academician',
    experience: '10+ Years Teaching & Mentoring Experience',
    initials: 'DW',
    tag: 'Founder & Head Mentor',
    glyph: 'founder',
    photo: '/images/Profile.png',
    featured: true,
  },
  {
    id: 'vikramjit-singh',
    name: 'Er. Vikramjit Singh',
    role: 'Senior PGT Physics Faculty',
    subject: 'Physics (Class 11th, 12th, JEE & NEET)',
    qualification: 'B.Tech (NIT), M.Sc. Physics',
    experience: '12+ Years Experience',
    initials: 'VS',
    tag: 'Physics',
    glyph: 'physics',
    photo: null,
    featured: false,
  },
  {
    id: 'neha-sharma',
    name: 'Dr. Neha Sharma',
    role: 'Senior PGT Chemistry Specialist',
    subject: 'Organic, Inorganic & Physical Chemistry',
    qualification: 'Ph.D., M.Sc. Chemistry (Gold Medalist)',
    experience: '11+ Years Experience',
    initials: 'NS',
    tag: 'Chemistry',
    glyph: 'chemistry',
    photo: null,
    featured: false,
  },
  {
    id: 'gurpreet-kaur',
    name: 'Prof. Gurpreet Kaur',
    role: 'Senior PGT Biology Faculty',
    subject: 'Botany & Zoology (11th, 12th & NEET)',
    qualification: 'M.Sc. Biotechnology, B.Ed.',
    experience: '10+ Years Experience',
    initials: 'GK',
    tag: 'Biology',
    glyph: 'biology',
    photo: null,
    featured: false,
  },
  {
    id: 'manish-kapoor',
    name: 'Prof. Manish Kapoor',
    role: 'Head of Mathematics Wing',
    subject: 'Mathematics (9th–12th, JEE & NDA)',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    experience: '14+ Years Experience',
    initials: 'MK',
    tag: 'Mathematics',
    glyph: 'mathematics',
    photo: null,
    featured: false,
  },
  {
    id: 'ritu-malhotra',
    name: 'Prof. Ritu Malhotra',
    role: 'Senior PGT Commerce Faculty',
    subject: 'Accountancy, Economics & Business Studies',
    qualification: 'M.Com., MBA (Finance), B.Ed.',
    experience: '11+ Years Experience',
    initials: 'RM',
    tag: 'Commerce',
    glyph: 'commerce',
    photo: null,
    featured: false,
  },
];

/* ---------- Admission enquiry ---------- */

export const COURSE_OPTIONS = [
  'Class 9th Foundation (CBSE / PSEB / ICSE)',
  'Class 10th Board Target Batch (CBSE / PSEB / ICSE)',
  'Class 11th / 12th Medical (PCB + NEET)',
  'Class 11th / 12th Non-Medical (PCM + JEE + NDA)',
  'Class 11th / 12th Commerce',
  'NEET-UG Target / Dropper Batch',
  'JEE Main & Advanced / Dropper Batch',
  'NDA Written Exam Preparation',
];

/* ---------- Footer ---------- */

/** Footer shortcuts into the programme explorer (wing id, and optionally a course id). */
export const FOOTER_WINGS = [
  { label: 'Classes 9th & 10th Foundation', wing: 'foundation' },
  { label: '11th & 12th Medical / Non-Medical', wing: 'senior', course: 'science-medical-non-medical' },
  { label: '11th & 12th Commerce Wing', wing: 'senior', course: 'commerce-stream' },
  { label: 'NEET-UG & JEE Preparation', wing: 'competitive' },
  { label: 'NDA Written Coaching', wing: 'competitive', course: 'nda-written' },
];
