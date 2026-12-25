import { useState } from 'react';
import { ExternalLink, FileCode2, Layers } from 'lucide-react';
import {
  ARCHITECTURE_NODES,
  REPO_BLOB_BASE,
  type ArchitectureNode,
} from '../data/quotaink';

interface SvgNodePos {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
}

const NODE_LAYOUT: SvgNodePos[] = [
  { id: 'collectors', x: 24, y: 48, w: 224, h: 78, accent: '#38bdf8' },
  { id: 'tray-renderer', x: 24, y: 164, w: 224, h: 86, accent: '#eceae1' },
  { id: 'watchdog', x: 24, y: 288, w: 224, h: 74, accent: '#f59e0b' },
  { id: 'lan-bridge', x: 312, y: 164, w: 212, h: 86, accent: '#34d399' },
  { id: 'pico-firmware', x: 588, y: 84, w: 228, h: 92, accent: '#eceae1' },
  { id: 'epaper-hardware', x: 588, y: 228, w: 228, h: 92, accent: '#34d399' },
];

const LAYER_LABELS: Record<ArchitectureNode['layer'], string> = {
  windows: 'Windows 10/11 Host',
  network: 'Trusted LAN (:48296)',
  pico: 'Raspberry Pi Pico 2 W',
  hardware: 'Waveshare 19408 & Case',
};

export function ArchitectureSection() {
  const [selectedId, setSelectedId] = useState<string>('lan-bridge');
  const selectedNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedId) ?? ARCHITECTURE_NODES[0];

  return (
    <section id="architecture" className="border-b border-obsidian-700/80 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-green">
            Interactive System Architecture
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-epaper-50 sm:text-4xl">
            Click any subsystem to inspect specs &amp; source files
          </h2>
          <p className="mt-3 text-base text-epaper-300">
            Trace how local AI quota readings travel from Windows collector scripts through HMAC-SHA256 LAN frames to MicroPython on RP2350 and the 4 MHz SPI e-paper bus.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Custom Clickable SVG Diagram */}
          <div className="overflow-hidden rounded-xl border border-obsidian-700 bg-obsidian-900/90 p-4 sm:p-6 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-epaper-300/80">
              <span>END-TO-END SIGNAL FLOW (SELECT A NODE)</span>
              <span>PORT 48296 · SPI(1) 4 MHZ</span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 840 390"
                className="h-auto w-full min-w-[640px]"
                role="img"
                aria-label="QuotaInk end-to-end system architecture diagram"
              >
                <defs>
                  <marker
                    id="arrow-epaper"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#c2beb0" />
                  </marker>
                  <marker
                    id="arrow-green"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
                  </marker>
                </defs>

                {/* Zone Bounding Frames */}
                <rect
                  x="10"
                  y="14"
                  width="254"
                  height="364"
                  rx="12"
                  fill="#0d0f13"
                  stroke="#232833"
                  strokeDasharray="4 4"
                />
                <text
                  x="24"
                  y="34"
                  fill="#9ca3af"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  WINDOWS HOST (%LOCALAPPDATA%\EinkDisplay)
                </text>

                <rect
                  x="298"
                  y="128"
                  width="240"
                  height="156"
                  rx="12"
                  fill="#0d0f13"
                  stroke="#232833"
                  strokeDasharray="4 4"
                />
                <text
                  x="312"
                  y="148"
                  fill="#34d399"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  LAN TRANSPORT (2.4 GHZ WI-FI)
                </text>

                <rect
                  x="574"
                  y="44"
                  width="256"
                  height="306"
                  rx="12"
                  fill="#0d0f13"
                  stroke="#232833"
                  strokeDasharray="4 4"
                />
                <text
                  x="588"
                  y="66"
                  fill="#eceae1"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  PICO 2 WH (RP2350) + EPAPER
                </text>

                {/* Connectors */}
                {/* Collectors -> Tray/Renderer */}
                <line
                  x1="136"
                  y1="126"
                  x2="136"
                  y2="160"
                  stroke="#c2beb0"
                  strokeWidth="2"
                  markerEnd="url(#arrow-epaper)"
                />
                <text
                  x="144"
                  y="148"
                  fill="#9ca3af"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  JSON/CSV/RPC
                </text>

                {/* Watchdog <-> Tray/Renderer */}
                <line
                  x1="136"
                  y1="288"
                  x2="136"
                  y2="254"
                  stroke="#f59e0b"
                  strokeWidth="1.75"
                  strokeDasharray="3 3"
                  markerEnd="url(#arrow-epaper)"
                />
                <text
                  x="144"
                  y="274"
                  fill="#f59e0b"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  10s status.txt
                </text>

                {/* Tray/Renderer -> LAN Bridge */}
                <line
                  x1="248"
                  y1="207"
                  x2="308"
                  y2="207"
                  stroke="#34d399"
                  strokeWidth="2"
                  markerEnd="url(#arrow-green)"
                />
                <text
                  x="253"
                  y="198"
                  fill="#34d399"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  4,745 B
                </text>

                {/* LAN Bridge -> Pico Firmware */}
                <path
                  d="M 524 207 C 556 207, 552 130, 584 130"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2"
                  markerEnd="url(#arrow-green)"
                />
                <text
                  x="527"
                  y="156"
                  fill="#34d399"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  4,777 B
                </text>

                {/* Pico Firmware -> Waveshare Hardware */}
                <line
                  x1="702"
                  y1="176"
                  x2="702"
                  y2="224"
                  stroke="#eceae1"
                  strokeWidth="2"
                  markerEnd="url(#arrow-epaper)"
                />
                <text
                  x="712"
                  y="204"
                  fill="#eceae1"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  SPI(1) 4 MHz
                </text>

                {/* External NTP & Open-Meteo note */}
                <text
                  x="588"
                  y="338"
                  fill="#9ca3af"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  NTP :123 (6h) · Open-Meteo HTTP (15m)
                </text>

                {/* Interactive Clickable Nodes */}
                {NODE_LAYOUT.map((pos) => {
                  const node = ARCHITECTURE_NODES.find((n) => n.id === pos.id);
                  if (!node) return null;
                  const active = node.id === selectedId;
                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={active}
                      aria-label={`Inspect ${node.label}`}
                      onClick={() => setSelectedId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(node.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <rect
                        x={pos.x}
                        y={pos.y}
                        width={pos.w}
                        height={pos.h}
                        rx="9"
                        fill={active ? '#171b22' : '#12151b'}
                        stroke={active ? pos.accent : '#323948'}
                        strokeWidth={active ? 2.25 : 1.25}
                      />
                      <circle cx={pos.x + 16} cy={pos.y + 22} r="4" fill={pos.accent} />
                      <text
                        x={pos.x + 28}
                        y={pos.y + 26}
                        fill="#f7f6f1"
                        fontSize="13"
                        fontFamily="Space Grotesk, sans-serif"
                        fontWeight="700"
                      >
                        {node.label}
                      </text>
                      <text
                        x={pos.x + 16}
                        y={pos.y + 48}
                        fill="#c2beb0"
                        fontSize="10.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.subtitle}
                      </text>
                      <text
                        x={pos.x + 16}
                        y={pos.y + pos.h - 12}
                        fill={active ? pos.accent : '#6b7280'}
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {active ? '● INSPECTING' : `${node.files.length} source files →`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Component Inspector Panel */}
          <aside className="flex flex-col justify-between rounded-xl border border-obsidian-700 bg-obsidian-900/95 p-6 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-700 bg-obsidian-850 px-2.5 py-0.5 font-mono text-[11px] text-signal-green">
                  <Layers className="h-3 w-3" />
                  {LAYER_LABELS[selectedNode.layer]}
                </span>
                <span className="font-mono text-[11px] text-epaper-300/70">
                  {selectedNode.files.length} files
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold text-epaper-50">
                {selectedNode.label}
              </h3>
              <p className="mt-1 font-mono text-xs text-epaper-300">
                {selectedNode.subtitle}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-epaper-200/90">
                {selectedNode.summary}
              </p>

              <div className="mt-5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-epaper-300/75">
                  Verified Specifications
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-epaper-200">
                  {selectedNode.specs.map((spec) => (
                    <li key={spec} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-green" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-obsidian-700 pt-4">
              <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-epaper-300/75">
                Source Files on GitHub
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selectedNode.files.map((file) => (
                  <a
                    key={file.path}
                    href={`${REPO_BLOB_BASE}/${file.path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-obsidian-700 bg-obsidian-950 px-2.5 py-1.5 font-mono text-[11px] text-epaper-100 transition hover:border-signal-green/60 hover:text-signal-green"
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{file.label}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
