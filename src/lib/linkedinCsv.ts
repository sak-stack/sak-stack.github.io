import type { RecommendationItem } from '../data/portfolioData';

/**
 * RFC 4180 CSV parser handling quoted fields, escaped quotes (""),
 * embedded commas/newlines, CRLF/LF endings, and optional UTF-8 BOM.
 */
function parseCsvRows(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      if (text[i + 1] === '\n') i += 1;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

function findColumn(headers: string[], candidates: string[]): number {
  const normalized = headers.map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  for (const name of candidates) {
    const idx = normalized.indexOf(name);
    if (idx !== -1) return idx;
  }
  return -1;
}

/**
 * Parses LinkedIn's official `Recommendations_Received.csv` export
 * (Settings & Privacy → Data privacy → Get a copy of your data → Recommendations).
 */
export function parseLinkedInRecommendationsCsv(csvText: string): {
  items: RecommendationItem[];
  skipped: number;
} {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return { items: [], skipped: 0 };
  }

  const headers = rows[0];
  const firstIdx = findColumn(headers, ['first name', 'firstname']);
  const lastIdx = findColumn(headers, ['last name', 'lastname']);
  const nameIdx = findColumn(headers, ['name', 'author', 'recommender', 'from']);
  const companyIdx = findColumn(headers, ['company', 'organization', 'org']);
  const roleIdx = findColumn(headers, ['job title', 'title', 'role', 'position']);
  const textIdx = findColumn(headers, ['text', 'recommendation', 'quote', 'body', 'message']);
  const dateIdx = findColumn(headers, ['creation date', 'date', 'created', 'created at']);
  const relIdx = findColumn(headers, ['relationship', 'relation', 'context']);
  const urlIdx = findColumn(headers, ['url', 'profile url', 'linkedin', 'linkedin url', 'link']);
  const statusIdx = findColumn(headers, ['status', 'visibility']);

  if (textIdx === -1) {
    throw new Error(
      'Could not find a "Text" column. Export Recommendations_Received.csv from LinkedIn.'
    );
  }

  const items: RecommendationItem[] = [];
  let skipped = 0;
  const now = Date.now();

  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const quote = (row[textIdx] ?? '').trim();
    if (!quote) {
      skipped += 1;
      continue;
    }

    if (statusIdx !== -1) {
      const status = (row[statusIdx] ?? '').trim().toUpperCase();
      if (status && ['HIDDEN', 'PENDING', 'DECLINED', 'DELETED', 'WITHDRAWN'].includes(status)) {
        skipped += 1;
        continue;
      }
    }

    const first = firstIdx !== -1 ? (row[firstIdx] ?? '').trim() : '';
    const last = lastIdx !== -1 ? (row[lastIdx] ?? '').trim() : '';
    const fullName =
      [first, last].filter(Boolean).join(' ') ||
      (nameIdx !== -1 ? (row[nameIdx] ?? '').trim() : '') ||
      'LinkedIn Connection';

    const role = roleIdx !== -1 ? (row[roleIdx] ?? '').trim() : '';
    const company = companyIdx !== -1 ? (row[companyIdx] ?? '').trim() : '';
    const date = dateIdx !== -1 ? (row[dateIdx] ?? '').trim() : '';
    const relationship = relIdx !== -1 ? (row[relIdx] ?? '').trim() : '';
    const url = urlIdx !== -1 ? (row[urlIdx] ?? '').trim() : '';

    items.push({
      id: `rec-li-${now}-${i}`,
      author: fullName,
      role,
      company,
      ...(relationship ? { relationship } : {}),
      ...(date ? { date } : {}),
      quote,
      ...(url ? { url } : {}),
    });
  }

  return { items, skipped };
}

/**
 * Derives the direct LinkedIn recommendations details URL from a profile URL.
 */
export function getLinkedInRecommendationsUrl(profileUrl: string): string {
  const trimmed = (profileUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (!/(^|\.)linkedin\.com$/i.test(parsed.hostname)) return trimmed;
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (cleanPath.endsWith('/details/recommendations')) {
      return `${parsed.origin}${cleanPath}/`;
    }
    if (/^\/in\/[^/]+$/i.test(cleanPath)) {
      return `${parsed.origin}${cleanPath}/details/recommendations/`;
    }
    return trimmed;
  } catch {
    return '';
  }
}
