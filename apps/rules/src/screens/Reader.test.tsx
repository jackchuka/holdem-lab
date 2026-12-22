import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture } from '../fixture.test-util';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { Reader } from './Reader';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const basics = fixture.SECTIONS[0];

const renderReader = (index: number, onRead = vi.fn(), go = vi.fn()) => {
  render(
    <I18nProvider value={createTranslator('ja')}>
      <Reader section={basics} lesson={basics.lessons[index]} onRead={onRead} go={go} />
    </I18nProvider>,
  );
  return { onRead, go };
};

function stubObserver(intersecting: boolean) {
  const instances: { cb: IntersectionObserverCallback }[] = [];
  class Observer {
    constructor(public cb: IntersectionObserverCallback) {
      instances.push(this);
    }
    observe(target: Element) {
      if (intersecting) this.cb([{ isIntersecting: true, target } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', Observer);
  return instances;
}

describe('Reader', () => {
  it('renders every kind of block', () => {
    renderReader(0);
    for (const text of ['Heading', 'Paragraph', 'Caption', 'Flush', 'Five suited', 'Illustration caption', 'Callout']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(document.querySelectorAll('[data-card]')).toHaveLength(5);
    expect(screen.getByRole('img', { name: '良い例：伏せた2枚のカードを両手で覆っている' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'スクショ' }).getAttribute('src')).toBe(`${import.meta.env.BASE_URL}shot-ja.png`);
  });

  it('shows the position in the section', () => {
    renderReader(1);
    expect(screen.getByText('2 / 2')).toBeTruthy();
  });

  it('marks a lesson read when its end is already on screen', () => {
    stubObserver(true);
    const { onRead } = renderReader(0);
    expect(onRead).toHaveBeenCalledTimes(1);
    expect(onRead).toHaveBeenCalledWith('hand-rankings');
  });

  it('does not mark read while the end is off screen', () => {
    stubObserver(false);
    const { onRead } = renderReader(0);
    expect(onRead).not.toHaveBeenCalled();
  });

  it('links to the neighbours and drops them at the section edges', () => {
    const { go } = renderReader(0);
    expect(screen.queryByRole('button', { name: /←.*b/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /次.*→/ }));
    expect(go).toHaveBeenCalledWith({ page: 'read', section: 'basics', lesson: 'betting' });
    cleanup();
    const second = renderReader(1);
    expect(screen.queryByRole('button', { name: /^次/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^←\s*h/ }));
    expect(second.go).toHaveBeenCalledWith({ page: 'read', section: 'basics', lesson: 'hand-rankings' });
  });

  it('goes back to the table of contents', () => {
    const { go } = renderReader(0);
    fireEvent.click(screen.getByRole('button', { name: /目次/ }));
    expect(go).toHaveBeenCalledWith({ page: 'toc' });
  });
});
