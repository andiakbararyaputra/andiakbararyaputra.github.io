import { describe, expect, it, vi } from 'vitest';
import { autocompleteCyberCommand, runCyberCommand, CommandContext } from '../utils/commands';

function createMockContext(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    lang: 'en',
    theme: 'volt',
    uptime: '00:01:23',
    soundEnabled: false,
    onSetLang: vi.fn(),
    onSetTheme: vi.fn(),
    onSetSound: vi.fn(),
    onScrollTo: vi.fn(),
    onOpenProject: vi.fn(),
    onOpenResume: vi.fn(),
    onReboot: vi.fn(),
    onCloseModal: vi.fn(),
    ...overrides,
  };
}

describe('autocompleteCyberCommand', () => {
  it('completes empty input to fastfetch and partial commands', () => {
    expect(autocompleteCyberCommand('')).toBe('fastfetch');
    expect(autocompleteCyberCommand('fast')).toBe('fastfetch ');
    expect(autocompleteCyberCommand('open tonal')).toBe('open tonal-dots');
    expect(autocompleteCyberCommand('theme cy')).toBe('theme cyan');
  });
});

describe('runCyberCommand', () => {
  it('prints system profile for fastfetch', () => {
    const out = runCyberCommand('fastfetch', createMockContext());
    expect(out.lines.join('\n')).toContain('CachyOS / Arch Linux');
    expect(out.lines.join('\n')).toContain('REPOS: 9');
  });

  it('opens a project case study and prints project details', () => {
    const onOpenProject = vi.fn();
    const out = runCyberCommand('open tonal-dots', createMockContext({ onOpenProject }));
    expect(onOpenProject).toHaveBeenCalledTimes(1);
    expect(onOpenProject.mock.calls[0][0].id).toBe('tonal-dots');
    expect(out.lines[0]).toContain('TONAL_DOTS');

    const catOut = runCyberCommand('cat finara', createMockContext());
    expect(catOut.lines.join('\n')).toContain('FINARA_APP');
    expect(catOut.lines.join('\n')).toContain('Flutter');
  });

  it('switches theme, language, and opens CV', () => {
    const onSetTheme = vi.fn();
    const onSetLang = vi.fn();
    const onOpenResume = vi.fn();

    runCyberCommand('theme cyan', createMockContext({ onSetTheme }));
    expect(onSetTheme).toHaveBeenCalledWith('cyan');

    runCyberCommand('lang id', createMockContext({ onSetLang }));
    expect(onSetLang).toHaveBeenCalledWith('id');

    runCyberCommand('cv', createMockContext({ onOpenResume }));
    expect(onOpenResume).toHaveBeenCalledTimes(1);
  });

  it('omits LinkedIn PENDING placeholder from contact output', () => {
    const out = runCyberCommand('contact', createMockContext());
    const joined = out.lines.join('\n');
    expect(joined).toContain('andiakbar121204@gmail.com');
    expect(joined).not.toContain('LINKEDIN');
    expect(joined).not.toContain('SOON');
  });

  it('supports reboot and reports unknown commands cleanly', () => {
    const onReboot = vi.fn();
    const rebootOut = runCyberCommand('reboot', createMockContext({ onReboot }));
    expect(onReboot).toHaveBeenCalledTimes(1);
    expect(rebootOut.lines[0]).toContain('REBOOT');

    const errOut = runCyberCommand('unknowncmd', createMockContext());
    expect(errOut.lines[0]).toContain('not recognized');
  });
});
