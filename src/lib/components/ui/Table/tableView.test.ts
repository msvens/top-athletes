import { describe, expect, it } from 'vitest';
import { cellValue, nextSort, sortRows } from './tableView';
import type { TableColumn } from './tableTypes';

interface Row {
	id: number;
	name: string;
	rating: number | null;
}

const rows: Row[] = [
	{ id: 1, name: 'Carlsen', rating: 2823 },
	{ id: 2, name: 'Andersson', rating: 2400 },
	{ id: 3, name: 'Berg', rating: null }
];

const columns: TableColumn<Row>[] = [
	{ id: 'name', header: 'Name', accessor: 'name', sortValue: (r) => r.name },
	{ id: 'rating', header: 'Rating', accessor: (r) => r.rating },
	{ id: 'plain', header: 'Plain', accessor: 'id' }
];

describe('nextSort', () => {
	it('cycles a column unsorted -> asc -> desc -> unsorted', () => {
		const asc = nextSort(null, 'name');
		expect(asc).toEqual({ columnId: 'name', direction: 'asc' });
		const desc = nextSort(asc, 'name');
		expect(desc).toEqual({ columnId: 'name', direction: 'desc' });
		expect(nextSort(desc, 'name')).toBeNull();
	});

	it('starts a different column fresh at asc', () => {
		expect(nextSort({ columnId: 'name', direction: 'desc' }, 'rating')).toEqual({
			columnId: 'rating',
			direction: 'asc'
		});
	});
});

describe('nextSort with a desc-first column', () => {
	it('cycles unsorted -> desc -> asc -> unsorted', () => {
		const a = nextSort(null, 'score', 'desc');
		expect(a).toEqual({ columnId: 'score', direction: 'desc' });
		const b = nextSort(a, 'score', 'desc');
		expect(b).toEqual({ columnId: 'score', direction: 'asc' });
		expect(nextSort(b, 'score', 'desc')).toBeNull();
	});
});

describe('sortRows', () => {
	it('orders by a column’s own compare when it has one, both ways', () => {
		const swedish = [
			{ id: 1, name: 'Ärla', rating: null },
			{ id: 2, name: 'Åby', rating: null },
			{ id: 3, name: 'Zebra', rating: null }
		];
		const byCollation: TableColumn<Row>[] = [
			{
				id: 'name',
				header: 'Name',
				accessor: 'name',
				sortValue: (r) => r.name,
				compare: (a, b) => a.name.localeCompare(b.name, 'sv')
			}
		];
		const asc = sortRows(swedish, byCollation, { columnId: 'name', direction: 'asc' });
		expect(asc.map((r) => r.name)).toEqual(['Zebra', 'Åby', 'Ärla']);
		const desc = sortRows(swedish, byCollation, { columnId: 'name', direction: 'desc' });
		expect(desc.map((r) => r.name)).toEqual(['Ärla', 'Åby', 'Zebra']);
	});

	it('returns the original order when unsorted', () => {
		expect(sortRows(rows, columns, null)).toBe(rows);
	});

	it('sorts ascending and descending', () => {
		const asc = sortRows(rows, columns, { columnId: 'name', direction: 'asc' });
		expect(asc.map((r) => r.name)).toEqual(['Andersson', 'Berg', 'Carlsen']);
		const desc = sortRows(rows, columns, { columnId: 'name', direction: 'desc' });
		expect(desc.map((r) => r.name)).toEqual(['Carlsen', 'Berg', 'Andersson']);
	});

	it('does not mutate the caller’s array', () => {
		const original = [...rows];
		sortRows(rows, columns, { columnId: 'name', direction: 'asc' });
		expect(rows).toEqual(original);
	});

	it('ignores a sort on a column with no sortValue', () => {
		expect(sortRows(rows, columns, { columnId: 'rating', direction: 'asc' })).toBe(rows);
	});
});

describe('cellValue', () => {
	it('reads a property accessor', () => {
		expect(cellValue(rows[0], columns[2])).toBe('1');
	});

	it('reads a function accessor', () => {
		expect(cellValue(rows[0], columns[1])).toBe('2823');
	});

	it('renders null and undefined as a dash', () => {
		expect(cellValue(rows[2], columns[1])).toBe('-');
		expect(cellValue(rows[0], { id: 'none', header: 'None' })).toBe('-');
	});

	it('renders zero and false rather than treating them as empty', () => {
		expect(cellValue({ id: 0, name: '', rating: 0 }, columns[1])).toBe('0');
	});
});
