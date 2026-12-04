/**
 * Merging score-sport results into data/sports.json. Each score-sport run writes its own
 * fragment (research/sports/<id>-<gender>.json), so runs can go in parallel; the orchestrator
 * merges them here, one writer, after they finish.
 */
import type { Sport } from '../../src/lib/model/schema';

/**
 * Add a scored sport, or the newly scored gender of an existing one. An existing sport keeps its
 * name, category and flags; only the fragment's gender values are taken.
 */
export function mergeSport(sports: Sport[], fragment: Sport, gender: 'm' | 'f'): Sport[] {
	const values = fragment.values[gender];
	if (!values) throw new Error(`fragment for ${fragment.id} has no ${gender} values`);
	const existing = sports.find((s) => s.id === fragment.id);
	if (!existing) return [...sports, { ...fragment, values: { [gender]: values } }];
	return sports.map((s) =>
		s === existing ? { ...s, values: { ...s.values, [gender]: values } } : s
	);
}
