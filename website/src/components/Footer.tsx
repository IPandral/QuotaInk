import { ExternalLink, ShieldAlert } from 'lucide-react';
import { Logo } from './Logo';
import { useRelease } from '../context/ReleaseContext';
import {
  CASE_LICENSE_URL,
  CUSTOM_DOMAIN,
  ISSUES_URL,
  LICENSE_URL,
  REPO_URL,
  SECURITY_ADVISORY_URL,
} from '../data/quotaink';

export function Footer() {
  const { release } = useRelease();

  return (
    <footer className="bg-obsidian-950 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Logo className="h-7 w-7" />
            <span className="text-base font-bold tracking-tight text-epaper-50">QuotaInk</span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-epaper-300">
              {release.version}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-epaper-300">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-epaper-50">
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <a href={release.allReleasesUrl} target="_blank" rel="noopener noreferrer" className="hover:text-epaper-50">
              Releases
            </a>
            <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-epaper-50">
              MIT
            </a>
            <a href={CASE_LICENSE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-epaper-50">
              CC BY 4.0
            </a>
            <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer" className="hover:text-epaper-50">
              Issues
            </a>
            <a
              href={SECURITY_ADVISORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-signal-amber hover:underline"
            >
              <ShieldAlert className="h-3 w-3" />
              <span>Security</span>
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-5 font-mono text-[11px] text-epaper-300/60 sm:flex-row">
          <span>© 2026 IPandral · {CUSTOM_DOMAIN}</span>
          <span>Open-Meteo weather (CC BY 4.0) · Waveshare epd_mono.py</span>
        </div>
      </div>
    </footer>
  );
}
