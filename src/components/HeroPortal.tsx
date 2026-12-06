import { ArrowUpRight, FileText, GitBranch, GraduationCap, Layers, Star, Terminal } from 'lucide-react';
import { Lang, PROFILE, PROJECTS, ProjectItem, UI_COPY } from '../data/portfolio';
import { GithubTelemetryState } from '../hooks/useGithubTelemetry';
import { useScrambleText } from '../hooks/useScrambleText';
import { cyberAudio } from '../utils/sound';
import { ThemePreset } from '../utils/preferences';
import { WireframeCanvas } from './WireframeCanvas';

interface HeroPortalProps {
  lang: Lang;
  theme: ThemePreset;
  telemetry: GithubTelemetryState;
  onOpenPalette: () => void;
  onOpenResume: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onScrollTo: (sectionId: string) => void;
}

const DOSSIER_STACK = ['TypeScript', 'Next.js 15', 'Fastify 5', 'Flutter', 'Python', 'Lua / Hyprland'];

export function HeroPortal({
  lang,
  theme,
  telemetry,
  onOpenPalette,
  onOpenResume,
  onOpenProject,
  onScrollTo,
}: HeroPortalProps) {
  const heroCopy = UI_COPY.hero;
  const voltWord = useScrambleText(heroCopy.titleVolt);
  const flagshipProject = PROJECTS[0];

  return (
    <section id="hero" className="hero-pin-stage">
      <div className="hero-ambient-cobalt" aria-hidden="true" />

      {/* Primary Hero Split: Value Proposition + Live Engineer Dossier */}
      <div className="hero-layer-one">
        <div className="hero-left-col">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
              <div className="hero-status-pill chamfer-pill">
                <span className="pulse-dot" />
                <span>{heroCopy.status[lang]}</span>
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--ink-muted)',
                  letterSpacing: '0.08em',
                }}
              >
                /01 // {PROFILE.handle.toUpperCase()}
              </span>
            </div>

            <h1
              className="hero-mega-title"
              onMouseEnter={() => {
                voltWord.trigger();
                cyberAudio.playHoverTick();
              }}
            >
              <span>{heroCopy.titleTop}</span>
              <span className="word-volt">{voltWord.displayText}</span>
              <span>{heroCopy.titleBottom}</span>
            </h1>

            <p className="hero-tagline">
              <strong>{PROFILE.fullName}</strong>: {heroCopy.tagline[lang]}
            </p>

            <div id="hero-cta-sentinel" className="hero-action-row">
              <button
                type="button"
                className="volt-cta"
                onClick={() => {
                  cyberAudio.playClickBlip();
                  onScrollTo('work');
                }}
                onMouseEnter={() => cyberAudio.playHoverTick()}
              >
                <span>{heroCopy.primaryCta[lang]}</span>
                <ArrowUpRight size={16} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                className="ghost-cta"
                onClick={() => {
                  cyberAudio.playClickBlip();
                  onOpenResume();
                }}
                onMouseEnter={() => cyberAudio.playHoverTick()}
              >
                <FileText size={15} style={{ color: 'var(--accent-cyan)' }} />
                <span>{heroCopy.cvCta[lang]}</span>
              </button>

              <button
                type="button"
                className="ghost-cta"
                onClick={() => {
                  cyberAudio.playClickBlip();
                  onOpenPalette();
                }}
                onMouseEnter={() => cyberAudio.playHoverTick()}
              >
                <Terminal size={15} style={{ color: 'var(--accent-volt)' }} />
                <span>{heroCopy.secondaryCta[lang]}</span>
              </button>
            </div>
          </div>

          <div className="hero-stamp-wrap">
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <svg
                width="54"
                height="54"
                viewBox="0 0 100 100"
                className="circular-stamp"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="stampCircle"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <circle cx="50" cy="50" r="20" fill="none" stroke="var(--grid-line-bright)" strokeWidth="1" />
                <circle cx="50" cy="50" r="4" fill="var(--accent-volt)" />
                <text
                  fill="#a2acc0"
                  fontSize="8.4"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="2.1"
                >
                  <textPath href="#stampCircle">
                    LINUX * SYSTEMS * WEB * MOBILE *
                  </textPath>
                </text>
              </svg>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--ink-secondary)',
                  lineHeight: 1.55,
                }}
              >
                <div style={{ color: 'var(--accent-volt)', fontWeight: 700 }}>
                  {PROFILE.coordinates.lat}° // {PROFILE.coordinates.lon}°
                </div>
                <div>{PROFILE.location}</div>
              </div>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                letterSpacing: '0.12em',
                color: 'var(--ink-muted)',
                textTransform: 'uppercase',
              }}
            >
              [ {heroCopy.scrollCue[lang]} ↓ ]
            </div>
          </div>
        </div>

        {/* Right HUD Frame: Live Engineer Dossier Panel over WireframeCanvas */}
        <div className="hero-right-col">
          <div className="hero-visual-frame hud-crosshair-box chamfer-card">
            <div className="hero-canvas-backdrop" aria-hidden="true">
              <WireframeCanvas theme={theme} />
            </div>

            <div className="hero-dossier-card">
              <div className="hero-dossier-header">
                <span className="hero-dossier-node">
                  ENGINEER_DOSSIER // {PROFILE.coordinates.node}
                </span>
                <span className="hero-dossier-badge">
                  <span className="pulse-dot" style={{ width: '6px', height: '6px' }} />
                  {lang === 'id' ? 'TERSEDIA' : 'AVAILABLE'}
                </span>
              </div>

              <div className="hero-dossier-role-block">
                <div className="hero-dossier-label">
                  {lang === 'id' ? 'TARGET_PERAN' : 'TARGET_ROLE'}
                </div>
                <div className="hero-dossier-role">
                  {lang === 'id'
                    ? 'Full-Stack & Systems Engineer (Magang / Junior)'
                    : 'Full-Stack & Systems Engineer (Intern / Junior)'}
                </div>
              </div>

              <div className="hero-dossier-stats">
                <div className="hero-dossier-stat">
                  <div className="hero-dossier-stat-label">
                    <Layers size={12} style={{ color: 'var(--accent-volt)' }} />
                    <span>{lang === 'id' ? 'REPOS' : 'REPOS'}</span>
                  </div>
                  <div className="hero-dossier-stat-val">{telemetry.publicRepos}</div>
                </div>

                <div className="hero-dossier-stat">
                  <div className="hero-dossier-stat-label">
                    <Star size={12} style={{ color: 'var(--accent-cyan)' }} />
                    <span>STARS</span>
                  </div>
                  <div className="hero-dossier-stat-val">{telemetry.totalStars}</div>
                </div>

                <div className="hero-dossier-stat">
                  <div className="hero-dossier-stat-label">
                    <GitBranch size={12} style={{ color: 'var(--accent-volt)' }} />
                    <span>{lang === 'id' ? 'TERBARU' : 'LATEST'}</span>
                  </div>
                  <div className="hero-dossier-stat-val mono-truncate" title={telemetry.latestRepo}>
                    {telemetry.latestRepo}
                  </div>
                </div>
              </div>

              <div className="hero-dossier-stack-wrap">
                <div className="hero-dossier-label">
                  {lang === 'id' ? 'STACK_UTAMA' : 'CORE_STACK'}
                </div>
                <div className="hero-dossier-chips">
                  {DOSSIER_STACK.map((item) => (
                    <span key={item} className="hero-dossier-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="hero-dossier-edu">
                <GraduationCap size={15} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                <span>
                  {PROFILE.education.shortInstitution} · {PROFILE.education.degree[lang]}
                </span>
              </div>

              <button
                type="button"
                className="hero-dossier-cta"
                onClick={() => {
                  cyberAudio.playClickBlip();
                  onOpenProject(flagshipProject);
                }}
                onMouseEnter={() => cyberAudio.playHoverTick()}
              >
                <span>
                  {lang === 'id'
                    ? `LIHAT PROYEK UTAMA // ${flagshipProject.title}`
                    : `INSPECT FLAGSHIP // ${flagshipProject.title}`}
                </span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Overview Strip (Always Accessible in Normal Flow) */}
      <div className="hero-layer-two">
        <div className="manifesto-card hud-crosshair-box chamfer-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: 'var(--accent-volt)',
              letterSpacing: '0.12em',
            }}
          >
            <span>{heroCopy.manifestoTag}</span>
            <span style={{ color: 'var(--accent-cyan)' }}>STATUS // SYNCED</span>
          </div>

          <h2 className="manifesto-headline">{heroCopy.manifestoHeading[lang]}</h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '24px',
              marginTop: '24px',
              paddingTop: '22px',
              borderTop: '1px solid var(--grid-line)',
            }}
          >
            <p
              style={{
                margin: 0,
                color: 'var(--ink-secondary)',
                fontSize: '1.02rem',
                lineHeight: 1.65,
              }}
            >
              {heroCopy.manifestoBody[lang]}
            </p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
              }}
            >
              {heroCopy.manifestoPoints[lang].map((point) => (
                <div
                  key={point}
                  style={{
                    padding: '10px 14px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.03)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <span style={{ color: 'var(--accent-volt)', marginRight: '8px' }}>&gt;</span>
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
