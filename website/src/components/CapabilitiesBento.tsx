import {
  Activity,
  Box,
  Clock,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { CAPABILITIES, REPO_BLOB_BASE } from '../data/quotaink';

const ICONS: Record<string, typeof Cpu> = {
  providers: Layers,
  epaper: Cpu,
  'lan-auth': ShieldCheck,
  'offline-clock': Clock,
  watchdog: Activity,
  enclosure: Box,
};

export function CapabilitiesBento() {
  return (
    <section id="capabilities" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
            Hardware &amp; Software Architecture
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
            Engineered for silent, continuous desk telemetry
          </h2>
          <p className="mt-3 text-base text-epaper-300">
            Every subsystem—from local Windows collector scripts and .NET watchdog recovery to MicroPython partial refresh loops and CadQuery enclosures—is inspectable in the repository.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-6">
          {CAPABILITIES.map((card) => {
            const Icon = ICONS[card.id] ?? Cpu;
            const colSpan = card.span === 'wide' ? 'md:col-span-4' : 'md:col-span-2';
            return (
              <article
                key={card.id}
                className={`group flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-6 transition hover:border-obsidian-600 hover:bg-obsidian-850 ${colSpan}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-epaper-300">
                      <Icon className="h-4 w-4 text-signal-green" />
                      {card.tag}
                    </span>
                    <a
                      href={`${REPO_BLOB_BASE}/${card.sourcePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-epaper-300/80 transition hover:text-epaper-50"
                    >
                      <span>{card.sourcePath}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold tracking-tight text-epaper-50">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-epaper-300">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-obsidian-700/80 pt-3.5 font-mono text-xs text-epaper-200/90">
                  {card.highlight}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
