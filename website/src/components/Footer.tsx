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
    <footer className="bg-obsidian-950 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Logo className="h-8 w-8" />
              <span className="text-lg font-bold tracking-tight text-epaper-50">
                QuotaInk
              </span>
              <span className="rounded border border-obsidian-700 bg-obsidian-900 px-2 py-0.5 font-mono text-[11px] text-epaper-300">
                {release.version}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-epaper-300">
              Open-source Wi-Fi e-ink AI quota monitor for Raspberry Pi Pico 2 WH and Waveshare Pico-ePaper-2.9 (SKU 19408).
            </p>
            <p className="mt-3 font-mono text-xs text-epaper-300/70">
              {CUSTOM_DOMAIN} · Open-Meteo weather (CC BY 4.0)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                Project
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-epaper-300">
                <li>
                  <a
                    href={release.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-epaper-50"
                  >
                    Downloads
                  </a>
                </li>
                <li>
                  <a
                    href={release.allReleasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-epaper-50"
                  >
                    Releases
                  </a>
                </li>
                <li>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-epaper-50"
                  >
                    <span>Repository</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                Licensing
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-epaper-300">
                <li>
                  <a
                    href={LICENSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-epaper-50"
                  >
                    MIT License (Code &amp; CAD)
                  </a>
                </li>
                <li>
                  <a
                    href={CASE_LICENSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-epaper-50"
                  >
                    CC BY 4.0 (STLs &amp; Renders)
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-epaper-200">
                Support &amp; Security
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-epaper-300">
                <li>
                  <a
                    href={ISSUES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-epaper-50"
                  >
                    GitHub Issues
                  </a>
                </li>
                <li>
                  <a
                    href={SECURITY_ADVISORY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-signal-amber hover:underline"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Private Security Advisories</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-obsidian-700/80 pt-6 font-mono text-xs text-epaper-300/70 sm:flex-row">
          <span>Copyright © 2026 IPandral · Pico Ink Dashboard case by IPandral (CC BY 4.0)</span>
          <span>Waveshare epd_mono.py retains upstream MIT-style license</span>
        </div>
      </div>
    </footer>
  );
}
