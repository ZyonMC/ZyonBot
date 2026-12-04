/** First row of a query that must return one (inserts with `returning`, aggregates). */
export function one<T>(rows: readonly T[]): T {
	const [row] = rows;
	if (row === undefined) throw new Error("Expected one row, got none");
	return row;
}
