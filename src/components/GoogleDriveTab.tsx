import { useEffect, useState, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Folder,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/googleAuth';
import {
  DEFAULT_DRIVE_FOLDER_ID,
  DEFAULT_DRIVE_FOLDER_URL,
  DriveApiError,
  describeFileType,
  detectProfileFields,
  extractFolderId,
  isFolder,
  listDriveFolder,
  readDriveFileText,
  type DetectedProfileFields,
  type DriveFileItem,
} from '../lib/googleDrive';
import type { PortfolioContent } from '../data/portfolioData';

interface GoogleDriveTabProps {
  content: PortfolioContent;
  onApplyContent: (next: PortfolioContent) => void;
}

export function GoogleDriveTab({ content, onApplyContent }: GoogleDriveTabProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [folderInput, setFolderInput] = useState(DEFAULT_DRIVE_FOLDER_URL);
  const [currentFolderId, setCurrentFolderId] = useState(DEFAULT_DRIVE_FOLDER_ID);
  const [folderStack, setFolderStack] = useState<{ id: string; name: string }[]>([
    { id: DEFAULT_DRIVE_FOLDER_ID, name: 'Reference Folder' },
  ]);

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<DriveFileItem | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isJsonContent, setIsJsonContent] = useState(false);
  const [detectedFields, setDetectedFields] = useState<DetectedProfileFields | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [applyMessage, setApplyMessage] = useState<string | null>(null);

  const fetchFolder = useCallback(async (folderId: string, token: string) => {
    setLoadingFiles(true);
    setDriveError(null);
    try {
      const items = await listDriveFolder(folderId, token);
      setFiles(items);
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        clearAccessToken();
        setAccessToken(null);
        setNeedsAuth(true);
        setAuthNotice('Your Google Drive session expired. Please sign in again to continue.');
      } else {
        setDriveError(
          err instanceof Error ? err.message : 'Unable to load files from Google Drive.'
        );
      }
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void fetchFolder(currentFolderId, token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, [currentFolderId, fetchFolder]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setDriveError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
      setNeedsAuth(false);
      await fetchFolder(currentFolderId, result.accessToken);
    } catch (err) {
      setAuthNotice(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setFiles([]);
    setSelectedFile(null);
    setExtractedText('');
    setDetectedFields(null);
    setApplyMessage(null);
  };

  const handleLoadFolderInput = async () => {
    if (!accessToken) return;
    const nextId = extractFolderId(folderInput);
    if (!nextId) return;
    setCurrentFolderId(nextId);
    setFolderStack([{ id: nextId, name: 'Reference Folder' }]);
    setSelectedFile(null);
    setExtractedText('');
    setDetectedFields(null);
    await fetchFolder(nextId, accessToken);
  };

  const handleOpenItem = async (item: DriveFileItem) => {
    if (!accessToken) return;

    if (isFolder(item)) {
      setCurrentFolderId(item.id);
      setFolderInput(`https://drive.google.com/drive/folders/${item.id}`);
      setFolderStack((prev) => [...prev, { id: item.id, name: item.name }]);
      setSelectedFile(null);
      setExtractedText('');
      setDetectedFields(null);
      await fetchFolder(item.id, accessToken);
      return;
    }

    setSelectedFile(item);
    setLoadingFile(true);
    setDriveError(null);
    setApplyMessage(null);
    setExtractedText('');
    setDetectedFields(null);
    setIsJsonContent(false);

    try {
      const result = await readDriveFileText(item, accessToken);
      setExtractedText(result.text);
      setIsJsonContent(result.isJsonContent);
      if (!result.isJsonContent && result.text) {
        setDetectedFields(detectProfileFields(result.text));
      }
    } catch (err) {
      if (err instanceof DriveApiError && err.status === 401) {
        clearAccessToken();
        setAccessToken(null);
        setNeedsAuth(true);
        setAuthNotice('Your Google Drive session expired. Please sign in again to continue.');
      } else {
        setDriveError(
          err instanceof Error ? err.message : `Unable to read "${item.name}".`
        );
      }
    } finally {
      setLoadingFile(false);
    }
  };

  const handleGoBackFolder = async () => {
    if (!accessToken || folderStack.length <= 1) return;
    const nextStack = folderStack.slice(0, -1);
    const parent = nextStack[nextStack.length - 1];
    setFolderStack(nextStack);
    setCurrentFolderId(parent.id);
    setFolderInput(`https://drive.google.com/drive/folders/${parent.id}`);
    setSelectedFile(null);
    setExtractedText('');
    setDetectedFields(null);
    await fetchFolder(parent.id, accessToken);
  };

  const handleCopyText = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      setCopiedText(false);
    }
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(extractedText) as PortfolioContent;
      if (!parsed || !parsed.profile || !Array.isArray(parsed.experience)) {
        throw new Error('Invalid format');
      }
      onApplyContent(parsed);
      setApplyMessage('Applied Drive content.json to your live draft. Click Download content.json below to publish.');
    } catch {
      setDriveError('This JSON file does not match the portfolio content.json structure.');
    }
  };

  const handleApplyDetected = () => {
    if (!detectedFields) return;
    const nextPhones = detectedFields.phones?.length
      ? detectedFields.phones.map((num, idx) => ({
          region: content.profile.phones[idx]?.region ?? (idx === 0 ? 'Primary' : 'Secondary'),
          number: num,
        }))
      : content.profile.phones;

    onApplyContent({
      ...content,
      profile: {
        ...content.profile,
        name: detectedFields.name ?? content.profile.name,
        role: detectedFields.role ?? content.profile.role,
        summary: detectedFields.summary ?? content.profile.summary,
        email: detectedFields.email ?? content.profile.email,
        linkedin: detectedFields.linkedin ?? content.profile.linkedin,
        github: detectedFields.github ?? content.profile.github,
        phones: nextPhones,
      },
    });
    setApplyMessage(
      'Updated detected profile fields in your live draft. Review them under Profile and download content.json to publish.'
    );
  };

  if (isCheckingAuth) {
    return (
      <div className="space-y-3 py-6">
        <div className="h-5 w-48 animate-pulse bg-[var(--bg-subtle)]" />
        <div className="h-12 w-full animate-pulse bg-[var(--bg-subtle)]" />
        <div className="h-12 w-full animate-pulse bg-[var(--bg-subtle)]" />
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="border border-[var(--border)] bg-[var(--surface)] p-6 text-center md:p-8">
        <p className="font-mono-tabular text-[11px] text-[var(--accent)]">
          Read-Only Google Drive Access
        </p>
        <h3 className="mt-2 font-display text-3xl font-medium text-[var(--ink)]">
          Connect your reference folder
        </h3>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
          Sign in with Google to browse your private Drive folder and read profile documents,
          resumes (Google Docs, PDF, Word, Markdown, or JSON) straight into your portfolio editor.
        </p>

        {authNotice && (
          <p className="mx-auto mt-4 max-w-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
            {authNotice}
          </p>
        )}

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={isSigningIn}
            onClick={handleSignIn}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-sm border border-[#747775] bg-white px-5 py-2.5 text-[14px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f7f8f8] disabled:opacity-60"
          >
            <svg
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              className="h-5 w-5 shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>{isSigningIn ? 'Signing in…' : 'Sign in with Google'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Account Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[var(--ink)] truncate">
            {user?.displayName || user?.email || 'Google Drive Connected'}
          </p>
          {user?.email && (
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] truncate">
              {user.email}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-1 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>

      {/* Folder URL Input */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={folderInput}
          onChange={(e) => setFolderInput(e.target.value)}
          placeholder="Paste Google Drive folder URL or ID"
          aria-label="Google Drive folder URL or ID"
          className="flex-1 border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => void handleLoadFolderInput()}
          disabled={loadingFiles}
          className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 border border-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Load Folder</span>
        </button>
      </div>

      {driveError && (
        <div className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700">
          {driveError}
        </div>
      )}

      {/* Breadcrumb / Back */}
      {folderStack.length > 1 && (
        <button
          type="button"
          onClick={() => void handleGoBackFolder()}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium text-[var(--accent)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to {folderStack[folderStack.length - 2].name}</span>
        </button>
      )}

      {/* Live Files List */}
      <div className="border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-[11px] font-medium text-[var(--ink-muted)]">
          <span>{folderStack[folderStack.length - 1]?.name}</span>
          <span className="font-mono-tabular">{files.length} items</span>
        </div>

        {loadingFiles ? (
          <div className="space-y-2 p-4">
            <div className="h-9 w-full animate-pulse bg-[var(--bg-subtle)]" />
            <div className="h-9 w-full animate-pulse bg-[var(--bg-subtle)]" />
            <div className="h-9 w-full animate-pulse bg-[var(--bg-subtle)]" />
          </div>
        ) : files.length === 0 ? (
          <p className="p-6 text-center text-[13px] text-[var(--ink-muted)]">
            No files found in this folder. Check the folder link or permissions and click Load
            Folder.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {files.map((item) => {
              const active = selectedFile?.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void handleOpenItem(item)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'hover:bg-[var(--bg-subtle)]/60 text-[var(--ink)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {isFolder(item) ? (
                        <Folder className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                      )}
                      <span className="truncate text-[13px] font-medium">{item.name}</span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)] whitespace-nowrap shrink-0">
                      {describeFileType(item)}
                      {item.modifiedTime
                        ? ` · ${new Date(item.modifiedTime).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}`
                        : ''}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Extracted Content Preview */}
      {selectedFile && (
        <div className="space-y-4 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[var(--ink)]">
                {selectedFile.name}
              </p>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {describeFileType(selectedFile)}
                {extractedText ? ` · ${extractedText.length.toLocaleString()} characters` : ''}
              </p>
            </div>
            {extractedText && (
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {copiedText ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Copied Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Extracted Text</span>
                  </>
                )}
              </button>
            )}
          </div>

          {loadingFile ? (
            <div className="h-28 w-full animate-pulse bg-[var(--surface)]" />
          ) : (
            <>
              <textarea
                readOnly
                rows={8}
                value={extractedText}
                placeholder="No readable text was found in this file."
                aria-label="Extracted document text"
                className="w-full border border-[var(--border)] bg-[var(--surface)] p-3 font-mono-tabular text-[11px] leading-[1.6] text-[var(--ink-secondary)] focus:outline-none"
              />

              {applyMessage && (
                <p className="text-[12px] font-medium text-[var(--accent)]">{applyMessage}</p>
              )}

              {isJsonContent && (
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="min-h-[38px] w-full cursor-pointer rounded-sm bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Apply content.json to Live Draft
                </button>
              )}

              {!isJsonContent && detectedFields && Object.keys(detectedFields).length > 0 && (
                <div className="space-y-3 border-t border-[var(--border)] pt-3">
                  <p className="text-[12px] font-semibold text-[var(--ink)]">
                    Detected Profile Fields
                  </p>
                  <ul className="space-y-1 text-[12px] text-[var(--ink-secondary)]">
                    {detectedFields.name && <li>Name: {detectedFields.name}</li>}
                    {detectedFields.role && <li>Role: {detectedFields.role}</li>}
                    {detectedFields.email && <li>Email: {detectedFields.email}</li>}
                    {detectedFields.phones && detectedFields.phones.length > 0 && (
                      <li>Phones: {detectedFields.phones.join(' · ')}</li>
                    )}
                    {detectedFields.linkedin && <li>LinkedIn: {detectedFields.linkedin}</li>}
                    {detectedFields.github && <li>GitHub: {detectedFields.github}</li>}
                    {detectedFields.summary && (
                      <li className="line-clamp-2">Summary: {detectedFields.summary}</li>
                    )}
                  </ul>
                  <button
                    type="button"
                    onClick={handleApplyDetected}
                    className="min-h-[38px] w-full cursor-pointer rounded-sm bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Apply Detected Fields to Draft
                  </button>
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
                Tip: Click <strong>Copy Extracted Text</strong> and paste it in chat anytime if
                you want your full career history, case studies, and metrics structured cleanly into
                your published site.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
