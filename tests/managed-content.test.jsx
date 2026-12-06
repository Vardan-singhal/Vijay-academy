import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Faculty from '../components/Faculty';
import ResultsBoard from '../components/ResultsBoard';
import HomePage from '../views/HomePage';
import { FACULTY } from '../data/siteData';

describe('SQL content on public pages', () => {
  it('supports deleting every faculty member and result without crashing', () => {
    const { container } = render(<HomePage faculty={[]} results={[]} />);
    expect(
      screen.getByText('No results have been published yet.'),
    ).toBeTruthy();
    expect(container.querySelectorAll('.faculty-chip')).toHaveLength(0);
  });
  it('supports removing the spotlight without hiding other faculty', () => {
    render(
      <Faculty
        records={[
          { ...FACULTY[1], name: 'Updated Physics Faculty', featured: false },
        ]}
      />,
    );
    expect(screen.getByText('Updated Physics Faculty')).toBeTruthy();
  });
  it('derives new year/exam filters from saved content and displays score and course', () => {
    window.history.replaceState(null, '', '/results?year=2027&stream=NDA');
    render(
      <ResultsBoard
        records={[
          {
            id: 'new',
            name: 'New Achiever',
            year: '2027',
            stream: 'NDA',
            course: 'NDA Foundation',
            scoreDisplay: '450 / 900',
            numericScore: 50,
            achievements: ['Qualified'],
          },
        ]}
      />,
    );
    expect(
      screen
        .getByRole('button', { name: 'Session 2027' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.getByRole('button', { name: 'NDA' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByText('New Achiever')).toBeTruthy();
    expect(screen.getByText(/NDA Foundation/)).toBeTruthy();
  });
});
