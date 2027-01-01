import { useState } from 'react';
import { Download, Github, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { useRelease } from '../context/ReleaseContext';
import { REPO_URL } from '../data/quotaink';

const NAV_LINKS = [
  { href: '#demo', label: 'Live Demo' },
  { href: '#hardware', label: 'Hardware' },
  { href: '#setup', label: 'Setup' },
  { href: '#specs', label: 'Specs' },
];

export function Navbar() {
  const { release } = useRelease();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-obsidian-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-epaper-50 transition hover:opacity-90"
          >
            <Logo className="h-7 w-7 shrink-0" />
            <span className="text-base font-bold tracking-tight">QuotaInk</span>
          </a>
          <a
            href={release.releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={release.name}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-epaper-300 transition hover:border-signal-green/50 hover:text-epaper-50"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
            <span>{release.version}</span>
          </a>
        </div>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-epaper-300 transition hover:text-epaper-50"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-epaper-200 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-epaper-50"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href={release.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-epaper-100 px-4 py-1.5 text-xs font-semibold text-obsidian-950 transition hover:bg-epaper-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-epaper-200 transition hover:bg-white/[0.08] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-obsidian-900/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-epaper-200 hover:bg-white/[0.06] hover:text-epaper-50"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 flex gap-2 border-t border-white/[0.07] pt-3">
              <a
                href={release.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-epaper-100 px-3 py-2 text-xs font-semibold text-obsidian-950"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-epaper-100"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
