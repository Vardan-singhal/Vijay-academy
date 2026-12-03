/**
 * ==========================================================================
 * Site imagery
 * ==========================================================================
 * IMPORTANT: every image below is an AI-generated, illustrative placeholder.
 * None of them shows the real Vijay Academy campus, its students or its staff.
 * Replace each file in public/images with authorised photography of the
 * academy (keeping the same file names and proportions) before launch, and
 * update the alt text to describe the real photographs.
 *
 * Original image files are served from public/images and optimised by Next.js

 * ==========================================================================
 */
const hero = '/images/hero.webp';
const aboutStudy = '/images/about-study.webp';
const aboutMentor = '/images/about-mentor.webp';
const classroom = '/images/smart-classroom.webp';
const wingFoundation = '/images/wing-foundation.webp';
const wingSenior = '/images/wing-senior.webp';
const wingCompetitive = '/images/wing-competitive.webp';

export const MEDIA = {
  hero: {
    src: hero,
    width: 1920,
    height: 1080,
    alt: 'Senior students taking notes in a classroom while a teacher explains a concept on a digital smart board',
  },
  aboutStudy: {
    src: aboutStudy,
    width: 720,
    height: 1280,
    alt: 'A student writing notes at a desk beside open textbooks',
  },
  aboutMentor: {
    src: aboutMentor,
    width: 900,
    height: 600,
    alt: "A teacher pointing to a line in a student's notebook during one-to-one doubt solving",
  },
  classroom: {
    src: classroom,
    width: 1120,
    height: 630,
    alt: 'Classroom with rows of desks, a wall-mounted digital smart board, air conditioning and a ceiling security camera',
  },
  wings: {
    foundation: {
      src: wingFoundation,
      width: 1000,
      height: 750,
      alt: 'Notebook with geometry sketches, a compass, a protractor and textbooks laid out on a desk',
    },
    senior: {
      src: wingSenior,
      width: 1000,
      height: 750,
      alt: 'Student in a lab coat holding a test tube above laboratory glassware',
    },
    competitive: {
      src: wingCompetitive,
      width: 1000,
      height: 750,
      alt: 'Student filling in an answer sheet with a pencil during a timed mock test',
    },
  },
};
