import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';

describe('Portfolio App integration', () => {
  it('renders hero and live engineer dossier immediately without blocking boot overlay', () => {
    render(<App />);

    expect(screen.queryByRole('dialog', { name: 'HUD Boot Sequence' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/SOFTWARE/i);
    expect(screen.getByText(/ENGINEER_DOSSIER/i)).toBeInTheDocument();
    expect(screen.getByText(/Full-Stack & Systems Engineer \(Intern \/ Junior\)/i)).toBeInTheDocument();
  });

  it('filters across all 9 projects including flagship builds when searching', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByRole('textbox', { name: /search all repositories/i });
    await user.type(searchInput, 'Next.js');

    expect(screen.getByText(/FILTERED_INDEX \/\/ 2 OF 9 PROJECTS/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'TOP250_CINEMA' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'SIFA_FALAK' })).toBeInTheDocument();
  });

  it('opens ProjectModal via dossier CTA and closes with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const inspectBtn = screen.getByRole('button', { name: /INSPECT FLAGSHIP \/\/ TONAL_DOTS/i });
    await user.click(inspectBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { name: 'TONAL_DOTS' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('opens ResumeModal with SIFA_FALAK included and copies plain-text CV', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    const cvButtons = screen.getAllByRole('button', { name: /VIEW \/ PRINT CV/i });
    await user.click(cvButtons[0]);

    const resumeDialog = screen.getByRole('dialog', { name: 'Printable ATS Resume' });
    expect(resumeDialog).toBeInTheDocument();
    expect(resumeDialog).toHaveTextContent('SIFA_FALAK');

    const copyBtn = screen.getByRole('button', { name: /COPY PLAIN-TEXT CV/i });
    await user.click(copyBtn);

    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(writeTextSpy.mock.calls[0][0]).toContain('SIFA_FALAK');
  });

  it('removes LinkedIn PENDING placeholder and copies quick-brief in ConnectFooter', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText');
    render(<App />);

    expect(screen.queryByText(/LINKEDIN \/\/ SOON/i)).not.toBeInTheDocument();

    const briefBox = screen.getByRole('textbox', { name: /short brief/i });
    await user.type(briefBox, 'Interested in discussing a summer SWE internship.');

    const copyBriefBtn = screen.getByRole('button', { name: /COPY BRIEF/i });
    await user.click(copyBriefBtn);

    expect(writeTextSpy).toHaveBeenCalled();
    const lastCall = writeTextSpy.mock.calls.at(-1)?.[0] ?? '';
    expect(lastCall).toContain('Interested in discussing a summer SWE internship.');
    expect(lastCall).toContain('andiakbar121204@gmail.com');
  });

  it('toggles language between EN and ID', async () => {
    const user = userEvent.setup();
    render(<App />);

    const langBtn = screen.getByRole('button', { name: /Toggle language EN \/ ID/i });
    await user.click(langBtn);

    expect(screen.getByText(/SISTEM AKTIF \/\/ TERBUKA UNTUK KOLABORASI/i)).toBeInTheDocument();
    await user.click(langBtn);
    expect(screen.getByText(/SYSTEM ONLINE \/\/ OPEN FOR COLLABORATION/i)).toBeInTheDocument();
  });
});
