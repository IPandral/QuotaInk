import { useState } from 'react';
import { Download, Github, Menu, Tag, X } from 'lucide-react';
import { Logo } from './Logo';
import { useRelease } from '../context/ReleaseContext';
import { REPO_URL } from '../data/quotaink';

const NAV_LINKS = [
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#simulator', label: 'Simulator' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#metrics', label: 'Telemetry' },
  { href: '#quickstart', label: 'Quick Start' },
  { href: '#reference', label: 'Reference' },
];

export function Navbar() {
  const { release } = useRelease();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-obsidian-700/80 bg-obsidian-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-epaper-50 transition hover:opacity-90"
          >
            <Logo className="h-8 w-8 shrink-0" />
            <span className="text-lg font-bold tracking-tight">QuotaInk</span>
          </a>
          <a
            href={release.releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={release.name}
            className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-700 bg-obsidian-900 px-2.5 py-0.5 font-mono text-xs text-epaper-200 transition hover:border-signal-green/60 hover:text-epaper-50"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
            <Tag className="h-3 w-3 text-epaper-300" />
            <span>{release.version}</span>
          </a>
        </div>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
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

        <div className="hidden items-center gap-2.5 sm:flex">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-obsidian-700 bg-obsidian-900 px-3 py-1.5 text-sm font-medium text-epaper-100 transition hover:border-obsidian-600 hover:bg-obsidian-800"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
          </a>
          <a
            href={release.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-epaper-100 px-3.5 py-1.5 text-sm font-semibold text-obsidian-950 transition hover:bg-epaper-50"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-md border border-obsidian-700 bg-obsidian-900 p-2 text-epaper-200 transition hover:bg-obsidian-800 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-obsidian-700 bg-obsidian-900/95 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-epaper-200 hover:bg-obsidian-800 hover:text-epaper-50"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-obsidian-700 pt-3">
              <a
                href={release.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-epaper-100 px-3 py-2 text-sm font-semibold text-obsidian-950"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-obsidian-700 bg-obsidian-850 px-3 py-2 text-sm font-medium text-epaper-100"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
