import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.matchMedia = (query) =>
    ({ matches: query.includes('reduced-motion'), media: query }) as MediaQueryList;
}
