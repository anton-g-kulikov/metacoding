import * as crypto from 'crypto';
import * as fs from 'fs-extra';
import * as path from 'path';
import { V2_GENERATED_FILES, V2_SHIPPED_FILES } from '../../src/services/v2-install';

describe('V2_SHIPPED_FILES', () => {
  const fixtures = path.join(__dirname, '../fixtures/v2-install');

  async function fingerprintsIn(directory: string): Promise<Record<string, string>> {
    const found: Record<string, string> = {};
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        Object.assign(found, await fingerprintsIn(full));
      } else {
        const key = path.relative(fixtures, full).split(path.sep).join('/');
        const content = await fs.readFile(full, 'utf8');
        found[key] = crypto.createHash('sha256').update(content).digest('hex');
      }
    }
    return found;
  }

  // The fixtures hold the files 2.0.1 installed; the package must carry their
  // fingerprints, apart from the files 2.x filled in from the init answers.
  test('matches the files 2.x installed', async () => {
    const shipped = await fingerprintsIn(fixtures);
    for (const generated of V2_GENERATED_FILES) {
      delete shipped[generated];
    }

    expect(V2_SHIPPED_FILES).toEqual(shipped);
  });
});
