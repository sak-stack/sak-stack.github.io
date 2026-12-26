import mammoth from 'mammoth';
import type { PortfolioContent } from '../data/portfolioData';

export const DEFAULT_DRIVE_FOLDER_ID = '1vpQcCtpnqCurmW_akUvvx9P1NU2Pk2dh';
export const DEFAULT_DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${DEFAULT_DRIVE_FOLDER_ID}`;

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
}

export class DriveApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function extractFolderId(input: string): string {
  const trimmed = input.trim();
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];
  return trimmed;
}

export async function listDriveFolder(
  folderId: string,
  accessToken: string
): Promise<DriveFileItem[]> {
  const safeId = folderId.replace(/'/g, "\\'");
  const params = new URLSearchParams({
    q: `'${safeId}' in parents and trashed = false`,
    fields: 'files(id,name,mimeType,modifiedTime,size)',
    pageSize: '100',
    orderBy: 'folder,modifiedTime desc',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    let message = `Unable to list folder (HTTP ${res.status}).`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Keep default error message
    }
    throw new DriveApiError(res.status, message);
  }

  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

function stripHtmlToText(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return (doc.body?.innerText || doc.body?.textContent || '').trim();
}

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pages.push(strings.join(' '));
  }

  return pages.join('\n\n').trim();
}

export function isFolder(file: DriveFileItem): boolean {
  return file.mimeType === 'application/vnd.google-apps.folder';
}

export function describeFileType(file: DriveFileItem): string {
  if (isFolder(file)) return 'Folder';
  if (file.mimeType === 'application/vnd.google-apps.document') return 'Google Doc';
  if (file.mimeType === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (file.mimeType === 'application/vnd.google-apps.spreadsheet') return 'Google Sheet';
  if (file.mimeType === 'application/pdf') return 'PDF';
  if (
    file.mimeType ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'Word (.docx)';
  }
  if (file.mimeType === 'application/json' || file.name.toLowerCase().endsWith('.json')) {
    return 'JSON';
  }
  if (file.mimeType === 'text/html' || file.name.toLowerCase().endsWith('.html')) {
    return 'HTML';
  }
  if (file.mimeType.startsWith('text/') || /\.(md|txt|csv)$/i.test(file.name)) {
    return 'Text';
  }
  return 'File';
}

export async function readDriveFileText(
  file: DriveFileItem,
  accessToken: string
): Promise<{ text: string; isJsonContent: boolean }> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  const handleError = async (res: Response) => {
    let msg = `Could not read "${file.name}" (HTTP ${res.status}).`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) msg = errBody.error.message;
    } catch {
      // Keep default message
    }
    throw new DriveApiError(res.status, msg);
  };

  // Google Workspace native formats
  if (file.mimeType === 'application/vnd.google-apps.document') {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/plain`,
      { headers }
    );
    if (!res.ok) await handleError(res);
    return { text: (await res.text()).trim(), isJsonContent: false };
  }

  if (file.mimeType === 'application/vnd.google-apps.presentation') {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/plain`,
      { headers }
    );
    if (!res.ok) await handleError(res);
    return { text: (await res.text()).trim(), isJsonContent: false };
  }

  if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/csv`,
      { headers }
    );
    if (!res.ok) await handleError(res);
    return { text: (await res.text()).trim(), isJsonContent: false };
  }

  // Binary / text downloads
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&supportsAllDrives=true`,
    { headers }
  );
  if (!res.ok) await handleError(res);

  const lowerName = file.name.toLowerCase();

  if (
    file.mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerName.endsWith('.docx')
  ) {
    const buffer = await res.arrayBuffer();
    const extracted = await mammoth.extractRawText({ arrayBuffer: buffer });
    return { text: extracted.value.trim(), isJsonContent: false };
  }

  if (file.mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    const buffer = await res.arrayBuffer();
    const text = await extractPdfText(buffer);
    return { text, isJsonContent: false };
  }

  const rawText = await res.text();

  if (file.mimeType === 'text/html' || lowerName.endsWith('.html')) {
    return { text: stripHtmlToText(rawText), isJsonContent: false };
  }

  if (file.mimeType === 'application/json' || lowerName.endsWith('.json')) {
    let isJsonContent = false;
    try {
      const parsed = JSON.parse(rawText) as Partial<PortfolioContent>;
      isJsonContent = Boolean(parsed && parsed.profile && Array.isArray(parsed.experience));
    } catch {
      isJsonContent = false;
    }
    return { text: rawText.trim(), isJsonContent };
  }

  return { text: rawText.trim(), isJsonContent: false };
}

export interface DetectedProfileFields {
  email?: string;
  phones?: string[];
  linkedin?: string;
  github?: string;
  summary?: string;
  name?: string;
  role?: string;
}

export function detectProfileFields(text: string): DetectedProfileFields {
  const fields: DetectedProfileFields = {};

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) fields.email = emailMatch[0];

  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[^\s,;)]+/i);
  if (linkedinMatch) fields.linkedin = linkedinMatch[0];

  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[^\s,;)]+/i);
  if (githubMatch) fields.github = githubMatch[0];

  const phoneMatches = text.match(/\+\d[\d\s\-()]{8,18}\d/g);
  if (phoneMatches) {
    fields.phones = Array.from(new Set(phoneMatches.map((p) => p.trim()))).slice(0, 2);
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines[0] && lines[0].length <= 60 && !lines[0].includes('@') && !/^https?:/i.test(lines[0])) {
    fields.name = lines[0];
  }

  if (lines[1] && lines[1].length <= 120 && !lines[1].includes('@')) {
    fields.role = lines[1];
  }

  // Pick first rich summary paragraph (80–550 chars)
  const summaryCandidate = lines.find(
    (line) =>
      line.length >= 90 &&
      line.length <= 580 &&
      !/^https?:/i.test(line) &&
      !line.includes('@') &&
      !/^(education|skills|certifications|experience)/i.test(line)
  );
  if (summaryCandidate) fields.summary = summaryCandidate;

  return fields;
}
