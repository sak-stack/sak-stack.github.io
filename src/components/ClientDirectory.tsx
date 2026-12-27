import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ClientItem, ClientSector } from '../data/portfolioData';

interface ClientDirectoryProps {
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

export function ClientDirectory({ clients }: ClientDirectoryProps) {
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
      <div className="flex flex-col gap-5 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
          role="tablist"
          aria-label="Filter clients by sector"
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
                className={`min-h-[36px] cursor-pointer border-b pb-1 text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-[var(--accent)] font-semibold text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {sector === 'All' ? `All (${clients.length})` : sector}
              </button>
            );
          })}
        </div>

        <div className="relative w-full shrink-0 lg:w-60">
          <Search
            className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter client roster…"
            aria-label="Search clients"
            className="w-full border-b border-[var(--border-strong)] bg-transparent py-1.5 pl-5 pr-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[var(--ink-muted)]">
          No organizations match “{query}”. Clear the filter to view all {clients.length} clients.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-8 gap-y-0 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((client, idx) => (
            <div
              key={`${client.sector}-${client.name}-${idx}`}
              className="flex flex-col justify-between border-b border-[var(--border)] py-3.5"
            >
              <span className="text-[14px] font-medium leading-snug text-[var(--ink)]">
                {client.name}
              </span>
              <span className="mt-0.5 text-[11px] text-[var(--ink-muted)] truncate">
                {client.sector}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
