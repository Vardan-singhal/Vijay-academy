import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CourseExplorer from '../components/CourseExplorer';
import ResultsBoard from '../components/ResultsBoard';
import Header from '../components/Header';
import AdmissionEnquiry from '../components/AdmissionEnquiry';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { COURSES, WINGS, COURSE_OPTIONS, RESULTS, RESULT_STREAMS, RESULT_YEARS } from '../data/siteData';

describe('programme explorer', () => {
  for (const course of COURSES) it(`opens ${course.id} and preserves enquiry preselection`, () => {
    window.history.replaceState(null, '', `/programmes?wing=${course.wing}&course=${course.id}`);
    render(<CourseExplorer />);
    const detail = screen.getByRole('article');
    expect(within(detail).getByRole('heading', { level: 2 }).textContent).toBe(course.title);
    expect(within(detail).getByText(course.timings)).toBeTruthy();
    for (const option of course.enquiry) {
      const url = new URL(within(detail).getByRole('link', { name: option.label }).href);
      expect(url.pathname).toBe('/admissions');
      expect(url.searchParams.get('course')).toBe(option.option);
      expect(url.searchParams.get('from')).toBe(course.id);
      expect(url.hash).toBe('#enquiry-form');
    }
  });
  it('updates the URL and selected course without scrolling', () => {
    window.history.replaceState(null, '', '/programmes');
    const view = render(<CourseExplorer />);
    for (const wing of WINGS) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(wing.name) }));
      expect(new URLSearchParams(window.location.search).get('wing')).toBe(wing.id);
      view.rerender(<CourseExplorer />);
      expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(COURSES.find(c => c.wing === wing.id).title);
    }
  });
  it('falls back safely for unknown query values', () => {
    window.history.replaceState(null, '', '/programmes?wing=invalid&course=invalid');
    render(<CourseExplorer />);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(COURSES[0].title);
  });
});

describe('ranked results', () => {
  it('shows the empty state and lets the visitor clear a future missing cohort', () => {
    const saved = RESULTS.splice(0);
    try {
      const view = render(<ResultsBoard />);
      expect(screen.getByRole('heading', { name: 'No results match this combination' })).toBeTruthy();
      RESULTS.push(...saved);
      fireEvent.click(screen.getByRole('button', { name: 'Show all results' }));
      // Next updates the query hook after native history replacement.
      view.unmount();
      render(<ResultsBoard />);
      expect(screen.getByText('Showing 8 of 8 records')).toBeTruthy();
    } finally {
      RESULTS.splice(0, RESULTS.length, ...saved);
    }
  });
  for (const year of RESULT_YEARS) for (const stream of RESULT_STREAMS) {
    it(`filters and sorts ${year.value} / ${stream.value}`, () => {
      window.history.replaceState(null, '', `/results?${new URLSearchParams({ year: year.value, stream: stream.value })}`);
      render(<ResultsBoard />);
      const expected = RESULTS.filter(r => (year.value === 'all' || r.year === year.value) && (stream.value === 'all' || r.stream === stream.value)).sort((a, b) => b.numericScore - a.numericScore);
      expect(screen.getByText(`Showing ${expected.length} of ${RESULTS.length} records`)).toBeTruthy();
      expect(screen.getAllByRole('heading', { level: 3 }).map(el => el.textContent)).toEqual(expected.map(r => r.name));
      expect(screen.getByRole('article').getAttribute('aria-label')).toBe(`Highest-ranked result: ${expected[0].name}`);
    });
  }
  it('changes and clears filters in the URL', () => {
    const view = render(<ResultsBoard />);
    fireEvent.click(screen.getByRole('button', { name: 'Session 2024' }));
    view.rerender(<ResultsBoard />);
    fireEvent.click(screen.getByRole('button', { name: 'Commerce' }));
    view.rerender(<ResultsBoard />);
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Ananya Verma');
    fireEvent.click(screen.getByRole('button', { name: 'All Academic Years' }));
    view.rerender(<ResultsBoard />);
    expect(window.location.search).toBe('?stream=Commerce');
  });
});

describe('admissions', () => {
  it('validates required fields and focuses the first invalid field', () => {
    render(<AdmissionEnquiry />);
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(screen.getAllByRole('alert')).toHaveLength(5);
    expect(document.activeElement.id).toBe('student-name');
    fireEvent.change(screen.getByLabelText(/Student Full Name/), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Parent \/ Student Mobile/), { target: { value: '5123456789' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(document.activeElement.id).toBe('phone-number');
    expect(screen.getAllByRole('alert')).toHaveLength(4);
  });
  it('normalises the mobile, confirms honestly, and resets', async () => {
    const user = userEvent.setup();
    render(<AdmissionEnquiry />);
    await user.type(screen.getByLabelText(/Student Full Name/), 'Aarav Sharma');
    fireEvent.change(screen.getByLabelText(/Parent \/ Student Mobile/), { target: { value: '+91 98729 75579' } });
    await user.selectOptions(screen.getByLabelText(/Select Class/), COURSE_OPTIONS[0]);
    for (const checkbox of screen.getAllByRole('checkbox')) await user.click(checkbox);
    await user.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect(screen.getByRole('status').textContent).toContain('Thank you, Aarav Sharma.');
    expect(screen.getByRole('status').textContent).toContain('has been sent to vijayacademy7@gmail.com');
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ type: 'admission', name: 'Aarav Sharma', phone: '9872975579', course: COURSE_OPTIONS[0] });
    expect(screen.getByRole('status').textContent).toContain('+91 9872975579');
    await user.click(screen.getByRole('button', { name: 'Submit another enquiry' }));
    expect(screen.getByLabelText(/Student Full Name/).value).toBe('');
    expect(screen.getByLabelText(/Select Class/).value).toBe('');
    expect(screen.getAllByRole('checkbox').every(input => !input.checked)).toBe(true);
  });
  it('preselects a linked course and prefills its message', () => {
    const course = COURSES[3];
    window.history.replaceState(null, '', `/admissions?${new URLSearchParams({ course: course.enquiry[0].option, from: course.id })}`);
    render(<AdmissionEnquiry />);
    expect(screen.getByLabelText(/Select Class/).value).toBe(course.enquiry[0].option);
    expect(screen.getByLabelText(/Message \/ Specific Query/).value).toContain(course.title);
  });
  it('retains an admission enquiry and never confirms success when email delivery fails', async () => {
    fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'We could not send your message right now.' }) });
    render(<AdmissionEnquiry />);
    fireEvent.change(screen.getByLabelText(/Student Full Name/), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Parent \/ Student Mobile/), { target: { value: '9872975579' } });
    fireEvent.change(screen.getByLabelText(/Select Class/), { target: { value: COURSE_OPTIONS[0] } });
    for (const checkbox of screen.getAllByRole('checkbox')) fireEvent.click(checkbox);
    fireEvent.click(screen.getByRole('button', { name: /Submit Admission Enquiry/ }));
    expect((await screen.findByRole('alert')).textContent).toContain('could not send');
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.getByLabelText(/Student Full Name/).value).toBe('Aarav Sharma');
    expect(screen.getByLabelText(/Select Class/).value).toBe(COURSE_OPTIONS[0]);
    expect(screen.getByRole('button', { name: /Submit Admission Enquiry/ }).disabled).toBe(false);
  });
  it('ignores unknown course and source values', () => {
    window.history.replaceState(null, '', '/admissions?course=invalid&from=invalid');
    render(<AdmissionEnquiry />);
    expect(screen.getByLabelText(/Select Class/).value).toBe('');
  });
});

describe('responsive header', () => {
  it('opens, locks scrolling, closes with Escape, and cleans up', () => {
    const view = render(<Header />);
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    view.unmount();
    expect(document.body.style.overflow).toBe('');
  });
  it('marks the current page in both navigation menus', () => {
    window.history.replaceState(null, '', '/faculty');
    render(<Header />);
    expect(document.querySelectorAll('a[aria-current="page"]')).toHaveLength(2);
    expect([...document.querySelectorAll('a[aria-current="page"]')].every(a => a.textContent.includes('Our Faculty'))).toBe(true);
  });
});

describe('academy contact links', () => {
  it('uses the requested email, call number and WhatsApp destination in contact, footer and admissions', () => {
    const { container } = render(<><Contact /><Footer /><AdmissionEnquiry /></>);
    const emailLinks = screen.getAllByRole('link', { name: 'vijayacademy7@gmail.com' });
    expect(emailLinks).toHaveLength(3);
    for (const link of emailLinks) expect(link.getAttribute('href')).toBe('mailto:vijayacademy7@gmail.com');
    const calls = [...container.querySelectorAll('a[href^="tel:"]')];
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every(link => link.getAttribute('href') === 'tel:+919872975579')).toBe(true);
    const chats = [...container.querySelectorAll('a[href^="https://wa.me/"]')];
    expect(chats.length).toBeGreaterThan(0);
    expect(chats.every(link => new URL(link.href).pathname === '/919872975579')).toBe(true);
  });
});
