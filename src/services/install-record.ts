import * as crypto from 'crypto';
import * as fs from 'fs-extra';
import * as path from 'path';

/** File name of the install record, kept in the workflow skill's folder. */
export const INSTALL_RECORD_FILE = '.metacoding-install.json';

interface InstallRecordFile {
  files: Record<string, string>;
}

function fingerprint(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * The fingerprints of the files metacoding last wrote for one agent. The
 * file stores each path relative to the agent's skills folder; callers pass
 * the paths update works with.
 */
export class InstallRecord {
  private constructor(
    private readonly recordPath: string,
    private readonly skillsDir: string,
    private readonly files: ReadonlyMap<string, string>
  ) {}

  /**
   * The record at recordPath. A record that is missing or cannot be read
   * loads empty, so it vouches for no file.
   */
  static async load(recordPath: string, skillsDir: string): Promise<InstallRecord> {
    let entries: Array<[string, string]> = [];
    try {
      const parsed = (await fs.readJson(recordPath)) as Partial<InstallRecordFile>;
      if (parsed && typeof parsed.files === 'object' && parsed.files !== null) {
        entries = Object.entries(parsed.files).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string'
        );
      }
    } catch {
      // Missing or not JSON: no file is vouched for.
    }
    return new InstallRecord(recordPath, skillsDir, new Map(entries));
  }

  /** Whether content is what metacoding last wrote at filePath. */
  wrote(filePath: string, content: string): boolean {
    return this.files.get(this.key(filePath)) === fingerprint(content);
  }

  /**
   * A record of the files kept: each one written now gets the fingerprint of
   * its new content, and each one left as it was keeps its earlier entry.
   * Files not kept drop out.
   */
  withFiles(
    kept: ReadonlyArray<{ path: string }>,
    written: ReadonlyArray<{ path: string; content: string }>
  ): InstallRecord {
    const next = new Map<string, string>();
    for (const file of kept) {
      const earlier = this.files.get(this.key(file.path));
      if (earlier !== undefined) {
        next.set(this.key(file.path), earlier);
      }
    }
    for (const file of written) {
      next.set(this.key(file.path), fingerprint(file.content));
    }
    return new InstallRecord(this.recordPath, this.skillsDir, next);
  }

  async write(): Promise<void> {
    const files = Object.fromEntries(
      [...this.files.entries()].sort(([a], [b]) => a.localeCompare(b))
    );
    await fs.outputJson(this.recordPath, { files } satisfies InstallRecordFile, {
      spaces: 2,
    });
  }

  private key(filePath: string): string {
    return path.relative(this.skillsDir, filePath).split(path.sep).join('/');
  }
}
