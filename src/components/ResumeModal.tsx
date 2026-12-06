import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import {
  EXPERIENCE_TIMELINE,
  Lang,
  PROFILE,
  PROJECTS,
  STACK_GROUPS,
} from '../data/portfolio';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { cyberAudio } from '../utils/sound';

interface ResumeModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onSetLang: (next: Lang) => void;
}

const CURATED_CV_IDS = ['tonal-dots', 'interview-app', 'top250', 'finara', 'sifa-falak'];

export function ResumeModal({ open, lang, onClose, onSetLang }: ResumeModalProps) {
  const [cvCopied, setCvCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap(containerRef, open);

  useEffect(() => {
    if (!open) return;
    setCvCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const experienceEntries = EXPERIENCE_TIMELINE.filter((item) => item.type !== 'education');
  const educationEntry = EXPERIENCE_TIMELINE.find((item) => item.type === 'education');
  const selectedProjects = CURATED_CV_IDS.map((id) =>
    PROJECTS.find((p) => p.id === id),
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleCopyPlainTextCv = async () => {
    cyberAudio.playClickBlip();
    const lines: string[] = [
      PROFILE.fullName.toUpperCase(),
      lang === 'id'
        ? 'Software & Systems Engineer | Mahasiswa S1 Teknik Informatika'
        : 'Software & Systems Engineer | Informatics Engineering Undergraduate',
      `Makassar, Indonesia | ${PROFILE.email} | github.com/andiakbararyaputra | andiakbararyaputra.github.io`,
      '',
      lang === 'id' ? 'RINGKASAN PROFIL' : 'PROFESSIONAL SUMMARY',
      PROFILE.summary[lang],
      '',
      lang === 'id' ? 'PENDIDIKAN' : 'EDUCATION',
      `${PROFILE.education.institution} — ${PROFILE.education.degree[lang]} (${PROFILE.education.period[lang]})`,
      ...(educationEntry ? educationEntry.bullets[lang].map((b) => `- ${b}`) : []),
      '',
      lang === 'id' ? 'PENGALAMAN & RISET' : 'EXPERIENCE & RESEARCH',
      ...experienceEntries.flatMap((entry) => [
        `${entry.role[lang]} (${entry.org[lang]}) | ${entry.period[lang]}`,
        ...entry.bullets[lang].map((b) => `- ${b}`),
      ]),
      '',
      lang === 'id' ? 'PROYEK PILIHAN' : 'SELECTED PROJECTS',
      ...selectedProjects.map(
        (p) =>
          `- ${p.title} [${p.stack.slice(0, 4).join(', ')}]: ${p.tagline[lang]} (${p.metrics[lang][0]})`,
      ),
      '',
      lang === 'id' ? 'KEAHLIAN TEKNIS' : 'TECHNICAL SKILLS',
      ...STACK_GROUPS.map(
        (g) =>
          `- ${g.label[lang].replace(/^\d+\s*\/\/\s*/, '')}: ${g.items.map((i) => i.name).join(', ')}`,
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCvCopied(true);
      window.setTimeout(() => setCvCopied(false), 2500);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Printable ATS Resume"
      className="ats-resume-overlay"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        tabIndex={-1}
        className="ats-resume-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Screen-only HUD Toolbar */}
        <div className="ats-resume-toolbar no-print">
          <div className="ats-toolbar-title">
            ATS_RESUME // {PROFILE.fullName.toUpperCase()}
          </div>

          <div className="ats-toolbar-actions">
            <button
              type="button"
              className="modal-hud-btn"
              onClick={() => {
                cyberAudio.playClickBlip();
                onSetLang(lang === 'en' ? 'id' : 'en');
              }}
            >
              <span>LANG: {lang.toUpperCase()}</span>
            </button>

            <button
              type="button"
              className={`modal-hud-btn ${cvCopied ? 'active' : ''}`}
              onClick={() => void handleCopyPlainTextCv()}
            >
              {cvCopied ? <Check size={13} /> : <Copy size={13} />}
              <span>
                {cvCopied
                  ? lang === 'id'
                    ? 'TERSALIN'
                    : 'COPIED'
                  : lang === 'id'
                    ? 'SALIN CV TEKS'
                    : 'COPY PLAIN-TEXT CV'}
              </span>
            </button>

            <button
              type="button"
              className="volt-cta"
              style={{ padding: '8px 14px', fontSize: '0.74rem' }}
              onClick={() => {
                cyberAudio.playClickBlip();
                window.print();
              }}
            >
              <Printer size={14} />
              <span>{lang === 'id' ? 'CETAK / SIMPAN PDF' : 'PRINT / SAVE PDF'}</span>
            </button>

            <button
              type="button"
              className="modal-hud-btn"
              onClick={() => {
                cyberAudio.playClickBlip();
                onClose();
              }}
              aria-label="Close resume modal"
            >
              <span>ESC</span>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Clean White Printable ATS Sheet */}
        <article className="ats-resume-sheet">
          <header className="ats-header">
            <h1>{PROFILE.fullName}</h1>
            <div className="ats-role-line">
              {lang === 'id'
                ? 'Software & Systems Engineer | Mahasiswa S1 Teknik Informatika'
                : 'Software & Systems Engineer | Informatics Engineering Undergraduate'}
            </div>
            <div className="ats-contact-line">
              <span>Makassar, Indonesia</span>
              <span>|</span>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <span>|</span>
              <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">
                github.com/andiakbararyaputra
              </a>
              <span>|</span>
              <a href={PROFILE.portfolioUrl} target="_blank" rel="noreferrer">
                andiakbararyaputra.github.io
              </a>
            </div>
          </header>

          <section className="ats-section">
            <h2>{lang === 'id' ? 'RINGKASAN PROFIL' : 'PROFESSIONAL SUMMARY'}</h2>
            <p>{PROFILE.summary[lang]}</p>
          </section>

          <section className="ats-section">
            <h2>{lang === 'id' ? 'PENDIDIKAN' : 'EDUCATION'}</h2>
            <div className="ats-entry-header">
              <strong>{PROFILE.education.institution}</strong>
              <span>{PROFILE.education.period[lang]}</span>
            </div>
            <div className="ats-entry-sub">{PROFILE.education.degree[lang]}</div>
            {educationEntry && (
              <ul>
                {educationEntry.bullets[lang].map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="ats-section">
            <h2>{lang === 'id' ? 'PENGALAMAN & RISET' : 'EXPERIENCE & RESEARCH'}</h2>
            {experienceEntries.map((entry) => (
              <div key={entry.id} className="ats-entry">
                <div className="ats-entry-header">
                  <strong>
                    {entry.role[lang]} ({entry.org[lang]})
                  </strong>
                  <span>{entry.period[lang]}</span>
                </div>
                <ul>
                  {entry.bullets[lang].map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="ats-section">
            <h2>{lang === 'id' ? 'PROYEK PILIHAN' : 'SELECTED PROJECTS'}</h2>
            {selectedProjects.map((project) => (
              <div key={project.id} className="ats-project-item">
                <div className="ats-entry-header">
                  <strong>{project.title}</strong>
                  <span>{project.stack.slice(0, 4).join(', ')}</span>
                </div>
                <p>
                  {project.tagline[lang]} ({project.metrics[lang][0]})
                </p>
              </div>
            ))}
          </section>

          <section className="ats-section">
            <h2>{lang === 'id' ? 'KEAHLIAN TEKNIS' : 'TECHNICAL SKILLS'}</h2>
            <div className="ats-skills-list">
              {STACK_GROUPS.map((group) => (
                <div key={group.id} className="ats-skill-row">
                  <strong>{group.label[lang].replace(/^\d+\s*\/\/\s*/, '')}: </strong>
                  <span>{group.items.map((item) => item.name).join(', ')}</span>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
