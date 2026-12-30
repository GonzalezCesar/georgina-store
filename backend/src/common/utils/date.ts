export function buildDateRange(from?: string, to?: string) {
  if (!from && !to) return undefined;

  const range: { gte?: Date; lte?: Date } = {};

  if (from) range.gte = new Date(from);
  if (to) {
    const end = new Date(to);
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
      end.setUTCHours(23, 59, 59, 999);
    }
    range.lte = end;
  }

  return range;
}
