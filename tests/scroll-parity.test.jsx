import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import SiteFrame from '../components/SiteFrame';
import config from '../next.config.mjs';

const page = <SiteFrame footer={<footer>Footer</footer>}><h1>Page</h1><section id="infrastructure">Campus</section></SiteFrame>;

describe('original navigation and asset fidelity', () => {
  it('keeps the initial scroll position, then starts a newly opened page at the top', () => {
    const view = render(page);
    expect(window.scrollTo).not.toHaveBeenCalled();
    window.history.replaceState(null, '', '/about');
    view.rerender(<SiteFrame footer={<footer>Footer</footer>}><h1>About</h1></SiteFrame>);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });
  it('lands cross-page section links immediately before setting up reveals', () => {
    const view = render(page);
    window.history.replaceState(null, '', '/about#infrastructure');
    view.rerender(<SiteFrame footer={null}><section id="infrastructure">Campus</section></SiteFrame>);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' });
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
  it('leaves Back/Forward restoration to Next navigation', () => {
    const view = render(page);
    window.history.replaceState(null, '', '/results');
    fireEvent.popState(window);
    view.rerender(<SiteFrame footer={null}><h1>Results</h1></SiteFrame>);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
  it('does not treat a query-only history change as the next page navigation', () => {
    const view = render(page);
    window.history.replaceState(null, '', '/?wing=senior');
    fireEvent.popState(window);
    window.history.replaceState(null, '', '/about');
    view.rerender(<SiteFrame footer={null}><h1>About</h1></SiteFrame>);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });
  it('serves the approved original images without resizing or lossy re-encoding', () => {
    expect(config.images.unoptimized).toBe(true);
  });
});
