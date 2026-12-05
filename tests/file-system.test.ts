import { describe, expect, it, vi } from 'vitest';
import {
  MAX_PROJECT_FILE_BYTES,
  pickOpenProjectFile,
  saveProjectWithHandle,
  supportsFileSystemOpen,
  supportsFileSystemSave,
} from '../src/authoring/file-system.js';
import type { FileSystemAccessHost, FileSystemFileHandleLike } from '../src/authoring/file-system.js';

function makeHandle(name: string, content: string, options: {
  size?: number;
  writeError?: Error;
  createWritableError?: Error;
} = {}): {
  handle: FileSystemFileHandleLike;
  written: string[];
  closed: boolean;
  aborted: boolean;
} {
  const state = { written: [] as string[], closed: false, aborted: false };
  const handle: FileSystemFileHandleLike = {
    name,
    async getFile() {
      const file = new File([content], name, { type: name.endsWith('.json') ? 'application/json' : 'text/html' });
      if (options.size !== undefined) {
        Object.defineProperty(file, 'size', { value: options.size });
      }
      return file;
    },
    async createWritable() {
      if (options.createWritableError) throw options.createWritableError;
      return {
        async write(data) {
          if (options.writeError) throw options.writeError;
          state.written.push(String(data));
        },
        async close() {
          state.closed = true;
        },
        async abort() {
          state.aborted = true;
        },
      };
    },
  };
  return { handle, ...state, get written() { return state.written; }, get closed() { return state.closed; }, get aborted() { return state.aborted; } };
}

describe('File System Access API helpers', () => {
  it('detects support cleanly on supported vs unsupported hosts', () => {
    expect(supportsFileSystemOpen({})).toBe(false);
    expect(supportsFileSystemSave({})).toBe(false);
    const supported: FileSystemAccessHost = {
      showOpenFilePicker: vi.fn(),
      showSaveFilePicker: vi.fn(),
    };
    expect(supportsFileSystemOpen(supported)).toBe(true);
    expect(supportsFileSystemSave(supported)).toBe(true);
  });

  it('opens JSON projects and musical HTML, handles AbortError, and enforces the 8 MB limit', async () => {
    const jsonMock = makeHandle('piece.music-notes.json', '{"version":1}');
    const htmlMock = makeHandle('sketch.html', '<music-staff></music-staff>');
    const hugeMock = makeHandle('huge.json', '{}', { size: MAX_PROJECT_FILE_BYTES + 1 });

    const openJson = await pickOpenProjectFile({ showOpenFilePicker: vi.fn().mockResolvedValue([jsonMock.handle]) });
    expect(openJson?.isProjectJson).toBe(true);
    expect(openJson?.handle.name).toBe('piece.music-notes.json');
    expect(openJson?.text).toBe('{"version":1}');

    const openHtml = await pickOpenProjectFile({ showOpenFilePicker: vi.fn().mockResolvedValue([htmlMock.handle]) });
    expect(openHtml?.isProjectJson).toBe(false);
    expect(openHtml?.text).toBe('<music-staff></music-staff>');

    const cancelled = await pickOpenProjectFile({
      showOpenFilePicker: vi.fn().mockRejectedValue(new DOMException('Cancelled', 'AbortError')),
    });
    expect(cancelled).toBeNull();

    await expect(
      pickOpenProjectFile({ showOpenFilePicker: vi.fn().mockResolvedValue([hugeMock.handle]) }),
    ).rejects.toThrow(/8 MB/);
  });

  it('saves directly to an existing handle, supports Save As, falls back on revoked permission, and aborts failed writes', async () => {
    const existing = makeHandle('existing.music-notes.json', '');
    const picked = makeHandle('copy.music-notes.json', '');
    const showSaveFilePicker = vi.fn().mockResolvedValue(picked.handle);
    const host: FileSystemAccessHost = { showSaveFilePicker };

    // Direct save to existing handle does not prompt the picker.
    const direct = await saveProjectWithHandle(existing.handle, 'fallback.music-notes.json', '{"v":1}', { host });
    expect(direct).toEqual({ handle: existing.handle, savedDirectly: true });
    expect(existing.written).toEqual(['{"v":1}']);
    expect(existing.closed).toBe(true);
    expect(showSaveFilePicker).not.toHaveBeenCalled();

    // Save As always prompts the picker and writes to the newly chosen handle.
    const saveAs = await saveProjectWithHandle(existing.handle, 'piece.music-notes.json', '{"v":2}', { saveAs: true, host });
    expect(saveAs).toEqual({ handle: picked.handle, savedDirectly: false });
    expect(picked.written).toEqual(['{"v":2}']);
    expect(picked.closed).toBe(true);
    expect(showSaveFilePicker).toHaveBeenCalledTimes(1);

    // Revoked permission on existing handle falls back to showSaveFilePicker.
    const revoked = makeHandle('revoked.music-notes.json', '', {
      createWritableError: new DOMException('Permission denied', 'NotAllowedError'),
    });
    const recovered = await saveProjectWithHandle(revoked.handle, 'piece.music-notes.json', '{"v":3}', { host });
    expect(recovered).toEqual({ handle: picked.handle, savedDirectly: false });
    expect(showSaveFilePicker).toHaveBeenCalledTimes(2);

    // Failed write aborts the writable stream and propagates the error.
    const broken = makeHandle('broken.music-notes.json', '', { writeError: new Error('Disk full') });
    await expect(saveProjectWithHandle(broken.handle, 'piece.music-notes.json', '{"v":4}', { host })).rejects.toThrow('Disk full');
    expect(broken.aborted).toBe(true);
  });
});
