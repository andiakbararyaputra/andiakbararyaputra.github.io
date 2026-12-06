import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Github, Mail, Send } from 'lucide-react';
import { Lang, PROFILE, UI_COPY } from '../data/portfolio';
import { THEME_PRESETS, ThemePreset } from '../utils/preferences';
import { cyberAudio } from '../utils/sound';
import { QrMatrixSvg } from './QrMatrixSvg';

interface ConnectFooterProps {
  lang: Lang;
  theme: ThemePreset;
  onOpenResume: () => void;
}

type InquiryIntent = 'internship' | 'fullstack' | 'oss';

const INQUIRY_INTENTS: Array<{
  id: InquiryIntent;
  label: Record<Lang, string>;
  subject: Record<Lang, string>;
}> = [
  {
    id: 'internship',
    label: { en: 'Internship / Junior Role', id: 'Magang / Junior Role' },
    subject: {
      en: 'Internship / Junior Software Engineer Opportunity',
      id: 'Peluang Magang / Junior Software Engineer',
    },
  },
  {
    id: 'fullstack',
    label: { en: 'Full-Stack / Mobile', id: 'Full-Stack / Mobile' },
    subject: {
      en: 'Full-Stack Web / Mobile Project Inquiry',
      id: 'Diskusi Proyek Web Full-Stack / Mobile',
    },
  },
  {
    id: 'oss',
    label: { en: 'Open-Source / Collab', id: 'Open-Source / Kolaborasi' },
    subject: {
      en: 'Open-Source / Technical Collaboration',
      id: 'Kolaborasi Teknis / Open-Source',
    },
  },
];

function HypercubeCanvas({ theme }: { theme: ThemePreset }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<ThemePreset>(theme);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let isVisible = false;
    let isTabVisible = !document.hidden;
    let t = 0.35;

    const vertices: [number, number, number, number][] = [];
    for (let i = 0; i < 16; i++) {
      vertices.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1,
      ]);
    }

    const edges: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff && (diff & (diff - 1)) === 0) {
          edges.push([i, j]);
        }
      }
    }

    const drawFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 210;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const tokens = THEME_PRESETS[themeRef.current];
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88);
      grad.addColorStop(0, `rgba(${tokens.secondaryRgb}, 0.38)`);
      grad.addColorStop(0.55, `rgba(${tokens.primaryRgb}, 0.14)`);
      grad.addColorStop(1, 'rgba(6, 7, 10, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      const cosA = Math.cos(t);
      const sinA = Math.sin(t);
      const cosB = Math.cos(t * 0.7);
      const sinB = Math.sin(t * 0.7);

      const projected = vertices.map(([x, y, z, w]) => {
        const x1 = x * cosA - w * sinA;
        const w1 = x * sinA + w * cosA;
        const y1 = y * cosB - z * sinB;
        const z1 = y * sinB + z * cosB;

        const wProj = 2.4 / (3.1 - w1);
        const x3 = x1 * wProj;
        const y3 = y1 * wProj;
        const z3 = z1 * wProj;

        const zProj = 2.6 / (3.4 - z3);
        return {
          sx: cx + x3 * zProj * 42,
          sy: cy + y3 * zProj * 42,
        };
      });

      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(${tokens.primaryRgb}, 0.8)`;
      ctx.beginPath();
      edges.forEach(([a, b], idx) => {
        if (idx % 4 !== 0) return;
        ctx.moveTo(projected[a].sx, projected[a].sy);
        ctx.lineTo(projected[b].sx, projected[b].sy);
      });
      ctx.stroke();

      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${tokens.secondaryRgb}, 0.56)`;
      ctx.beginPath();
      edges.forEach(([a, b], idx) => {
        if (idx % 4 === 0) return;
        ctx.moveTo(projected[a].sx, projected[a].sy);
        ctx.lineTo(projected[b].sx, projected[b].sy);
      });
      ctx.stroke();

      projected.forEach((p, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? tokens.primary : tokens.secondary;
        ctx.fillRect(p.sx - 2, p.sy - 2, 4, 4);
      });
    };

    const tick = () => {
      if (!isVisible || !isTabVisible || reduced) {
        animId = 0;
        return;
      }
      t += 0.012;
      drawFrame();
      animId = requestAnimationFrame(tick);
    };

    const syncAnimation = () => {
      if (!reduced && isVisible && isTabVisible) {
        if (!animId) {
          animId = requestAnimationFrame(tick);
        }
      } else if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    redrawRef.current = () => {
      if (!animId) drawFrame();
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncAnimation();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncAnimation();
      },
      { rootMargin: '120px' },
    );

    drawFrame();
    observer.observe(canvas);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      redrawRef.current = null;
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={210}
      height={210}
      aria-hidden="true"
      style={{ width: '210px', height: '210px', margin: '0 auto' }}
    />
  );
}

export function ConnectFooter({ lang, theme, onOpenResume }: ConnectFooterProps) {
  const header = UI_COPY.connectHeader;
  const [emailCopied, setEmailCopied] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [intent, setIntent] = useState<InquiryIntent>('internship');
  const [senderName, setSenderName] = useState('');
  const [briefText, setBriefText] = useState('');

  const handleCopyEmail = async () => {
    cyberAudio.playClickBlip();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const activeIntent = INQUIRY_INTENTS.find((item) => item.id === intent) ?? INQUIRY_INTENTS[0];

  const buildBriefPayload = () => {
    const subject = senderName.trim()
      ? `[${activeIntent.subject[lang]}] — ${senderName.trim()}`
      : activeIntent.subject[lang];
    const defaultNote =
      lang === 'id'
        ? 'Halo Andi, saya tertarik berdiskusi mengenai peran/proyek terkait.'
        : 'Hi Andi, I would like to connect regarding an engineering opportunity.';
    const messageBody = briefText.trim() || defaultNote;
    const fromLine = senderName.trim()
      ? lang === 'id'
        ? `Dari: ${senderName.trim()}\n`
        : `From: ${senderName.trim()}\n`
      : '';
    const fullBody = `${fromLine}${lang === 'id' ? 'Topik' : 'Topic'}: ${activeIntent.label[lang]}\n\n${messageBody}`;
    return { subject, fullBody };
  };

  const handleOpenMailto = () => {
    cyberAudio.playClickBlip();
    const { subject, fullBody } = buildBriefPayload();
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
    window.location.href = mailtoUrl;
  };

  const handleCopyBrief = async () => {
    cyberAudio.playClickBlip();
    const { subject, fullBody } = buildBriefPayload();
    const formatted = `To: ${PROFILE.email}\nSubject: ${subject}\n\n${fullBody}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 2500);
    } catch {
      // Fallback gracefully if clipboard API is unavailable
    }
  };

  return (
    <footer id="connect">
      <div className="connect-grid">
        {/* Left: Call to action + 4D Tesseract */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="section-index-tag" style={{ marginBottom: 0 }}>
            {header.tag}
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 3.6vw, 3.1rem)',
              fontWeight: 800,
              lineHeight: 0.98,
            }}
          >
            {header.title[lang].split(' ')[0]}{' '}
            <span style={{ color: 'var(--accent-volt)' }}>
              {header.title[lang].split(' ').slice(1).join(' ') || 'NODE_'}
            </span>
          </h2>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.6, fontSize: '0.94rem' }}>
            {header.subtitle[lang]}
          </p>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
            BASED IN {PROFILE.location.toUpperCase()}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px', paddingTop: '6px' }}>
            <HypercubeCanvas theme={theme} />
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.66rem',
                letterSpacing: '0.14em',
                color: 'var(--ink-muted)',
              }}
            >
              4D_TESSERACT // {PROFILE.coordinates.node}
            </span>
          </div>
        </div>

        {/* Center: Recruiter Quick-Brief Composer (Zero Backend) */}
        <div className="quick-brief-card hud-crosshair-box chamfer-card">
          <div className="quick-brief-header">
            <span className="quick-brief-tag">
              {lang === 'id' ? '// KIRIM_RINGKASAN_CEPAT' : '// RECRUITER_QUICK_BRIEF'}
            </span>
            <span className="quick-brief-sub">MAILTO // CLIPBOARD</span>
          </div>

          <div className="quick-brief-pills" role="group" aria-label={lang === 'id' ? 'Jenis kontak' : 'Inquiry type'}>
            {INQUIRY_INTENTS.map((item) => {
              const active = intent === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`quick-brief-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                    cyberAudio.playClickBlip();
                    setIntent(item.id);
                  }}
                >
                  {item.label[lang]}
                </button>
              );
            })}
          </div>

          <div className="quick-brief-fields">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Nama / Perusahaan (opsional)'
                  : 'Name / Company (optional)'
              }
              aria-label={lang === 'id' ? 'Nama atau perusahaan' : 'Name or company'}
              className="quick-brief-input"
            />
            <textarea
              rows={3}
              value={briefText}
              onChange={(e) => setBriefText(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Ceritakan singkat posisi, proyek, atau jadwal diskusi...'
                  : 'Short brief on the role, project scope, or preferred schedule...'
              }
              aria-label={lang === 'id' ? 'Pesan singkat' : 'Short brief'}
              className="quick-brief-textarea"
            />
          </div>

          <div className="quick-brief-actions">
            <button
              type="button"
              className="volt-cta"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={handleOpenMailto}
              onMouseEnter={() => cyberAudio.playHoverTick()}
            >
              <Send size={14} />
              <span>{lang === 'id' ? 'BUKA DI EMAIL' : 'OPEN IN EMAIL'}</span>
            </button>

            <button
              type="button"
              className={`ghost-cta ${briefCopied ? 'active' : ''}`}
              onClick={() => void handleCopyBrief()}
              onMouseEnter={() => cyberAudio.playHoverTick()}
            >
              {briefCopied ? <Check size={14} style={{ color: 'var(--accent-volt)' }} /> : <Copy size={14} />}
              <span>
                {briefCopied
                  ? lang === 'id'
                    ? 'TERSALIN'
                    : 'COPIED'
                  : lang === 'id'
                    ? 'SALIN PESAN'
                    : 'COPY BRIEF'}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Direct Channels, Copy Email, ATS CV & Scannable QR Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="ghost-cta"
            style={{ justifyContent: 'space-between', width: '100%' }}
            onMouseEnter={() => cyberAudio.playHoverTick()}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <Github size={16} style={{ color: 'var(--accent-volt)' }} />
              github.com/andiakbararyaputra
            </span>
            <ArrowUpRight size={15} />
          </a>

          <div className="email-action-row">
            <a
              href={`mailto:${PROFILE.email}`}
              className="ghost-cta"
              style={{ flex: 1, justifyContent: 'space-between', minWidth: 0 }}
              onMouseEnter={() => cyberAudio.playHoverTick()}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                <Mail size={16} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                {PROFILE.email}
              </span>
              <ArrowUpRight size={15} style={{ flexShrink: 0 }} />
            </a>

            <button
              type="button"
              className={`copy-email-btn chamfer-btn ${emailCopied ? 'copied' : ''}`}
              onClick={() => void handleCopyEmail()}
              aria-label="Copy email address"
            >
              {emailCopied ? <Check size={14} /> : <Copy size={14} />}
              <span>{emailCopied ? 'COPIED' : 'COPY'}</span>
            </button>
          </div>

          <button
            type="button"
            className="volt-cta"
            style={{ justifyContent: 'space-between', width: '100%' }}
            onClick={() => {
              cyberAudio.playClickBlip();
              onOpenResume();
            }}
            onMouseEnter={() => cyberAudio.playHoverTick()}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <FileText size={16} />
              {UI_COPY.hero.cvCta[lang]}
            </span>
            <ArrowUpRight size={15} />
          </button>

          <div className="qr-card">
            <QrMatrixSvg size={88} />
            <div className="qr-card-meta">
              <div className="qr-card-label">{header.qrLabel[lang]}</div>
              <div className="qr-card-sub">
                {lang === 'id'
                  ? 'Arahkan kamera ponsel untuk membuka profil GitHub.'
                  : 'Scan with phone camera to open GitHub profile.'}
              </div>
              <div className="qr-card-code">{PROFILE.brandCode}2026</div>
            </div>
          </div>
        </div>
      </div>

      {/* Refined Technical HUD Bottom Footer Strip */}
      <div className="hud-footer-strip-wrap">
        <div className="hud-footer-strip-text">{header.footerStrip}</div>
      </div>
    </footer>
  );
}
