// Keeps finished audio and translations, so a repeated line costs no credits
// and plays at once.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export function createCache(dir) {
  const pending = new Map();
  const name = (id) => createHash('sha256').update(id).digest('hex').slice(0, 32);

  function bytes(id, make) {
    const key = name(id);
    if (!pending.has(key)) {
      pending.set(key, (async () => {
        const path = join(dir, key);
        const old = await readFile(path).catch(() => null);
        if (old) return old;
        const made = await make();
        await mkdir(dir, { recursive: true });
        await writeFile(`${path}.tmp`, made);
        await rename(`${path}.tmp`, path);
        return made;
      })().finally(() => pending.delete(key)));
    }
    return pending.get(key);
  }
  const json = async (id, make) =>
    JSON.parse(await bytes(id, async () => Buffer.from(JSON.stringify(await make()))));

  return { bytes, json, name };
}
