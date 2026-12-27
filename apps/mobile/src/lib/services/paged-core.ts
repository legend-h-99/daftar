const PAGE_SIZE = 200;
const MAX_PAGES = 100;

/** Read the bare arrays returned by the production API, including every page. */
export async function collectPages<T>(fetchPage: (page: number, limit: number) => Promise<unknown>): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const data = await fetchPage(page, PAGE_SIZE);
    if (!Array.isArray(data)) throw new Error('تعذر قراءة القائمة من الخادم');
    rows.push(...data as T[]);
    if (data.length < PAGE_SIZE) return rows;
  }
  throw new Error('القائمة كبيرة جدًا؛ تعذر تحميلها كاملة');
}
