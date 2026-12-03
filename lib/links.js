import { ROUTES } from '../data/siteData';

/** Link to the programme explorer opened on a wing (and optionally one of its courses). */
export function programmeLink(wing, course) {
  const params = new URLSearchParams({ wing });
  if (course) params.set('course', course);
  return { pathname: ROUTES.programmes, query: Object.fromEntries(params) };
}

/**
 * Link to the admission form with a dropdown option preselected.
 * `courseId` records which course the visitor came from, so the message can be prefilled.
 */
export function enquiryLink(option, courseId) {
  const params = new URLSearchParams({ course: option });
  if (courseId) params.set('from', courseId);
  return { pathname: ROUTES.admissions, query: Object.fromEntries(params), hash: '#enquiry-form' };
}
