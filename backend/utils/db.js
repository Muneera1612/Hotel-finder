import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '..', 'data', 'hotels.json');

let writeQueue = Promise.resolve();

/**
 * Read all hotel records from the JSON file database.
 */
export async function readHotels() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      await fs.writeFile(DB_PATH, '[]', 'utf-8');
      return [];
    }
    throw error;
  }
}

/**
 * Persist hotel records to the JSON file database using an atomic write queue.
 */
export function writeHotels(hotels) {
  writeQueue = writeQueue.then(async () => {
    const tempPath = `${DB_PATH}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(hotels, null, 2), 'utf-8');
    await fs.rename(tempPath, DB_PATH);
  });
  return writeQueue;
}
