export const MAX_PROJECT_FILE_BYTES = 8_000_000;

export interface FileSystemWritableLike {
  write(data: string | Blob | BufferSource): Promise<void>;
  close(): Promise<void>;
  abort?(reason?: unknown): Promise<void>;
}

export interface FileSystemFileHandleLike {
  readonly name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<FileSystemWritableLike>;
}

export interface FilePickerTypeLike {
  readonly description?: string;
  readonly accept: Readonly<Record<string, readonly string[]>>;
}

export interface OpenFilePickerOptionsLike {
  readonly multiple?: boolean;
  readonly excludeAcceptAllOption?: boolean;
  readonly types?: readonly FilePickerTypeLike[];
}

export interface SaveFilePickerOptionsLike {
  readonly suggestedName?: string;
  readonly excludeAcceptAllOption?: boolean;
  readonly types?: readonly FilePickerTypeLike[];
}

export interface FileSystemAccessHost {
  readonly showOpenFilePicker?: (options?: OpenFilePickerOptionsLike) => Promise<readonly FileSystemFileHandleLike[]>;
  readonly showSaveFilePicker?: (options?: SaveFilePickerOptionsLike) => Promise<FileSystemFileHandleLike>;
}

export interface OpenedProjectFile {
  readonly file: File;
  readonly text: string;
  readonly handle: FileSystemFileHandleLike;
  readonly isProjectJson: boolean;
}

const PROJECT_OPEN_TYPES: readonly FilePickerTypeLike[] = [
  {
    description: 'Music Notes project or musical HTML',
    accept: {
      'application/json': ['.json'],
      'text/html': ['.html', '.htm'],
    },
  },
];

const PROJECT_SAVE_TYPES: readonly FilePickerTypeLike[] = [
  {
    description: 'Music Notes project',
    accept: {
      'application/json': ['.json'],
    },
  },
];

export function supportsFileSystemOpen(host: FileSystemAccessHost = globalThis as FileSystemAccessHost): boolean {
  return typeof host?.showOpenFilePicker === 'function';
}

export function supportsFileSystemSave(host: FileSystemAccessHost = globalThis as FileSystemAccessHost): boolean {
  return typeof host?.showSaveFilePicker === 'function';
}

export function isPickerAbortError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';
}

export async function pickOpenProjectFile(
  host: FileSystemAccessHost = globalThis as FileSystemAccessHost,
): Promise<OpenedProjectFile | null> {
  if (!supportsFileSystemOpen(host)) return null;
  let handles: readonly FileSystemFileHandleLike[];
  try {
    handles = await host.showOpenFilePicker!({
      multiple: false,
      types: PROJECT_OPEN_TYPES,
    });
  } catch (error) {
    if (isPickerAbortError(error)) return null;
    throw error;
  }
  const handle = handles[0];
  if (!handle) return null;
  const file = await handle.getFile();
  if (file.size > MAX_PROJECT_FILE_BYTES) {
    throw new Error('This file is too large. Projects are limited to 8 MB.');
  }
  const text = await file.text();
  const isProjectJson = text.trimStart().startsWith('{') || file.name.toLowerCase().endsWith('.json');
  return { file, text, handle, isProjectJson };
}

export async function writeTextToHandle(handle: FileSystemFileHandleLike, text: string): Promise<void> {
  const writable = await handle.createWritable();
  try {
    await writable.write(text);
    await writable.close();
  } catch (error) {
    try { await writable.abort?.(error); } catch { /* ignore abort errors */ }
    throw error;
  }
}

export async function pickSaveProjectFile(
  suggestedName: string,
  text: string,
  host: FileSystemAccessHost = globalThis as FileSystemAccessHost,
): Promise<FileSystemFileHandleLike | null> {
  if (!supportsFileSystemSave(host)) return null;
  let handle: FileSystemFileHandleLike;
  try {
    handle = await host.showSaveFilePicker!({
      suggestedName,
      types: PROJECT_SAVE_TYPES,
    });
  } catch (error) {
    if (isPickerAbortError(error)) return null;
    throw error;
  }
  await writeTextToHandle(handle, text);
  return handle;
}

export async function saveProjectWithHandle(
  currentHandle: FileSystemFileHandleLike | undefined,
  suggestedName: string,
  text: string,
  options: { readonly saveAs?: boolean; readonly host?: FileSystemAccessHost } = {},
): Promise<{ readonly handle: FileSystemFileHandleLike; readonly savedDirectly: boolean } | null> {
  const host = options.host ?? (globalThis as FileSystemAccessHost);
  if (!options.saveAs && currentHandle) {
    try {
      await writeTextToHandle(currentHandle, text);
      return { handle: currentHandle, savedDirectly: true };
    } catch (error) {
      const name = typeof error === 'object' && error !== null ? (error as { name?: unknown }).name : undefined;
      if (name !== 'NotAllowedError' && name !== 'InvalidStateError' && name !== 'NotFoundError') {
        throw error;
      }
      // Fall through to Save As picker when permission was revoked or the file moved.
    }
  }
  const picked = await pickSaveProjectFile(suggestedName, text, host);
  return picked ? { handle: picked, savedDirectly: false } : null;
}
