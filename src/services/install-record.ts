import * as crypto from 'crypto';
import * as fs from 'fs-extra';
import * as path from 'path';
import { V2_GENERATED_FILES, V2_SHIPPED_FILES } from './v2-install';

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
    private readonly files: ReadonlyMap<string, string>,
    /** Files metacoding filled in, which it vouches for whatever they hold. */
    private readonly generated: ReadonlySet<string> = new Set()
  ) {}

  /**
   * The record at recordPath. An install with no readable record is treated
   * as 2.x, which wrote none: a record that is missing, is not JSON, or does
   * not map each path to a fingerprint loads as the files 2.x installed.
   */
  static async load(recordPath: string, skillsDir: string): Promise<InstallRecord> {
    try {
      const parsed = (await fs.readJson(recordPath)) as Partial<InstallRecordFile> | null;
      const files = parsed?.files;
      if (
        typeof files === 'object' &&
        files !== null &&
        !Array.isArray(files) &&
        Object.values(files).every((value) => typeof value === 'string')
      ) {
        return new InstallRecord(recordPath, skillsDir, new Map(Object.entries(files)));
      }
    } catch {
      // Missing or not JSON: read as a 2.x install below.
    }
    return new InstallRecord(
      recordPath,
      skillsDir,
      new Map(Object.entries(V2_SHIPPED_FILES)),
      new Set(V2_GENERATED_FILES)
    );
  }

  /**
   * Whether metacoding vouches for content at filePath: it is what metacoding
   * last wrote there, or the file is one metacoding filled in itself.
   */
  wrote(filePath: string, content: string): boolean {
    const key = this.key(filePath);
    return this.generated.has(key) || this.files.get(key) === fingerprint(content);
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
