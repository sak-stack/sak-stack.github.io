import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import type { ClientItem, ClientSector } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

interface ClientUniverseProps {
  clients: ClientItem[];
}

const SECTORS: ('All' | ClientSector)[] = [
  'All',
  'Banking & Insurance',
  'Aviation & Logistics',
  'Energy & Industry',
  'Telecom & Media',
  'Consumer & Retail',
  'Healthcare & Life Sciences',
];

const SECTOR_DOT_COLOR: Record<ClientSector, string> = {
  'Banking & Insurance': '#1b365d',
  'Aviation & Logistics': '#2a6073',
  'Energy & Industry': '#8a6534',
  'Telecom & Media': '#6d3c52',
  'Consumer & Retail': '#4a5568',
  'Healthcare & Life Sciences': '#1f5c4a',
};

export function ClientUniverse({ clients }: ClientUniverseProps) {
  const [activeSector, setActiveSector] = useState<'All' | ClientSector>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((client) => {
      const matchSector = activeSector === 'All' || client.sector === activeSector;
      const matchQuery =
        !q ||
        client.name.toLowerCase().includes(q) ||
        client.sector.toLowerCase().includes(q);
      return matchSector && matchQuery;
    });
  }, [clients, activeSector, query]);

  return (
    <div className="space-y-8">
      {/* Controls Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter clients by industry sector"
        >
          {SECTORS.map((sector) => {
            const active = sector === activeSector;
            return (
              <button
                key={sector}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSector(sector)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active
                    ? 'prism-btn'
                    : 'glass-plane-quiet text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
                }`}
              >
                {sector !== 'All' && !active && (
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: SECTOR_DOT_COLOR[sector] }}
                    aria-hidden="true"
                  />
                )}
                <span>{sector === 'All' ? `All (${clients.length})` : sector}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Search */}
        <div className="relative w-full lg:w-64 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find client or sector…"
            aria-label="Search clients"
            className="glass-plane-quiet w-full rounded-full py-2 pl-9 pr-4 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Floating Client Constellation Mosaic */}
      {filtered.length === 0 ? (
        <div className="glass-plane-quiet rounded-2xl p-10 text-center text-[14px] text-[var(--ink-muted)]">
          No clients match “{query}”. Clear the search to view all {clients.length} enterprise
          organizations.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((client) => (
            <SpotlightCard
              key={`${client.sector}-${client.name}`}
              className="glass-plane-quiet group flex min-h-[78px] flex-col justify-between rounded-xl px-4 py-3.5 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
            >
              <span className="text-[13px] font-semibold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                {client.name}
              </span>
              <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] truncate">
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: SECTOR_DOT_COLOR[client.sector] }}
                  aria-hidden="true"
                />
                <span className="truncate">{client.sector}</span>
              </span>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
