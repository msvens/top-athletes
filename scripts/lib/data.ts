/**
 * Reads and schema-checks everything in data/. Throws on the first unreadable or invalid file,
 * with the file name and zod's issue list; cross-file checks are crossCheck's job.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { Athlete, Countries, Sports, type Dataset } from '../../src/lib/model/schema';

export const DATA_DIR = join(import.meta.dirname, '..', '..', 'data');

function parseFile<T>(path: string, schema: z.ZodType<T>): T {
	const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
	const result = schema.safeParse(raw);
	if (!result.success) {
		throw new Error(`${path}:\n${z.prettifyError(result.error)}`);
	}
	return result.data;
}

export function loadDataset(dir = DATA_DIR): Dataset {
	const athleteDir = join(dir, 'athletes');
	return {
		sports: parseFile(join(dir, 'sports.json'), Sports),
		countries: parseFile(join(dir, 'countries.json'), Countries),
		athletes: readdirSync(athleteDir)
			.filter((f) => f.endsWith('.json'))
			.sort()
			.map((file) => ({ file, athlete: parseFile(join(athleteDir, file), Athlete) }))
	};
}
