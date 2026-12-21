import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider, createTranslator } from '../i18n/i18n';
import { QrPanel } from './QrPanel';

const ui = (url: string) => (
  <I18nProvider value={createTranslator('ja')}>
    <QrPanel url={url} revision={1} fullscreen={false} />
  </I18nProvider>
);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('QrPanel', () => {
  it('clears the copied label when the url changes', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn(() => Promise.resolve()) } });
    const view = render(ui('https://example.com/#a'));
    fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'コピーしました' })).toBeTruthy());
    view.rerender(ui('https://example.com/#b'));
    expect(screen.queryByRole('button', { name: 'コピーしました' })).toBeNull();
  });

  it('shows the url in a read-only textarea when the clipboard is unavailable', () => {
    vi.stubGlobal('navigator', {});
    render(ui('https://example.com/#a'));
    fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    const box = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe('https://example.com/#a');
  });

  it('falls back when writing to the clipboard is rejected', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn(() => Promise.reject(new Error('no'))) } });
    render(ui('https://example.com/#a'));
    fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    await waitFor(() => expect(screen.getByRole('textbox')).toBeTruthy());
  });
});
