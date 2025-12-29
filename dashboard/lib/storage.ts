import fs from 'fs/promises';
import path from 'path';
import { XRayTrace } from './types';

const DATA_DIR = path.join(process.cwd(), 'data', 'traces');

/**
 * Save a trace to the filesystem
 */
export async function saveTrace(trace: XRayTrace): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, `${trace.traceId}.json`);
  await fs.writeFile(filePath, JSON.stringify(trace, null, 2));
}

/**
 * Read all traces from the filesystem
 */
export async function readTraces(): Promise<XRayTrace[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const files = await fs.readdir(DATA_DIR);

    const traces = await Promise.all(
      files
        .filter(f => f.endsWith('.json'))
        .map(async (file) => {
          const content = await fs.readFile(
            path.join(DATA_DIR, file),
            'utf-8'
          );
          return JSON.parse(content) as XRayTrace;
        })
    );

    // Sort by most recent first
    return traces.sort((a, b) =>
      new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  } catch (error) {
    console.error('Error reading traces:', error);
    return [];
  }
}

/**
 * Read a specific trace by ID
 */
export async function readTrace(traceId: string): Promise<XRayTrace | null> {
  try {
    const filePath = path.join(DATA_DIR, `${traceId}.json`);
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as XRayTrace;
  } catch (error) {
    console.error(`Error reading trace ${traceId}:`, error);
    return null;
  }
}
