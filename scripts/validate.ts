/** `pnpm data:validate`: schema + cross-file checks over data/. Exits 1 on any problem. */
import { crossCheck } from '../src/lib/model/validate';
import { loadDataset } from './lib/data';

try {
	const data = loadDataset();
	const problems = crossCheck(data);
	if (problems.length) {
		console.error(
			`data: ${problems.length} problem(s)\n` + problems.map((p) => `  - ${p}`).join('\n')
		);
		process.exit(1);
	}
	const estimates = data.sports
		.flatMap((s) => Object.values(s.values).flatMap((v) => Object.values(v)))
		.filter((v) => v.confidence === 'estimate').length;
	console.log(
		`data ok: ${data.athletes.length} athletes, ${data.sports.length} sports` +
			(estimates ? ` (${estimates} sport values still estimates)` : '')
	);
} catch (e) {
	console.error((e as Error).message);
	process.exit(1);
}
