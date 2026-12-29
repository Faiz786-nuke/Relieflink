import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Recent Node versions define their own localStorage, which hides the one from jsdom.
const { jsdom } = globalThis as unknown as { jsdom: { window: Window } };
Object.defineProperty(globalThis, 'localStorage', { value: jsdom.window.localStorage, configurable: true });

// The router builds a Request per navigation. Node's Request rejects jsdom's AbortSignal.
globalThis.Request = class extends Request {
  constructor(input: RequestInfo | URL, init: RequestInit = {}) {
    super(input, { ...init, signal: undefined });
  }
};

// jsdom has no dialog methods; these cover what the Dialog component relies on.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};
window.scrollTo = vi.fn() as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();
URL.createObjectURL = vi.fn(() => 'blob:test');
URL.revokeObjectURL = vi.fn();
// Downloads click a link; jsdom would try to follow it.
HTMLAnchorElement.prototype.click = vi.fn();

afterEach(() => {
  cleanup();
  localStorage.clear();
});
