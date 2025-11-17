import type { Category } from '../lib/api';

interface TransactionFiltersProps {
  filters: {
    from?: string;
    to?: string;
    categoryCode?: string;
    size: number;
  };
  onFiltersChange: (filters: TransactionFiltersProps['filters']) => void;
  onSubmit: () => void;
  onReset: () => void;
  isLoading?: boolean;
  categories: Category[];
}

export const TransactionFilters = ({
  filters,
  onFiltersChange,
  onSubmit,
  onReset,
  isLoading = false,
  categories,
}: TransactionFiltersProps) => {
  const handleInput = (field: keyof TransactionFiltersProps['filters'], value: string | number | undefined) => {
    const processedValue =
      field === 'size'
        ? Number(value)
        : field === 'categoryCode'
          ? value === '' || value === undefined
            ? undefined
            : (value as string)
          : typeof value === 'string' && value.trim() === ''
            ? undefined
            : value;
    onFiltersChange({
      ...filters,
      [field]: processedValue,
    });
  };

  return (
    <section className="card filters">
      <header className="filters__header">
        <div>
          <h2>Transactions</h2>
          <p className="filters__subtitle">Filter entries by date, category, or adjust page size.</p>
          {categories.length === 0 && <p className="form__hint">Categories are loading…</p>}
        </div>
        <div className="filters__actions">
          <button className="btn ghost" type="button" onClick={onReset} disabled={isLoading}>
            Reset
          </button>
          <button className="btn" type="button" onClick={onSubmit} disabled={isLoading || categories.length === 0}>
            {isLoading ? 'Loading…' : 'Load data'}
          </button>
        </div>
      </header>

      <div className="filters__grid">
        <label className="form__field">
          <span>Category</span>
          <select
            value={filters.categoryCode ?? ''}
            onChange={(event) => handleInput('categoryCode', event.target.value || undefined)}
            disabled={categories.length === 0}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.code} value={category.code}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form__field">
          <span>From date</span>
          <input
            type="date"
            value={filters.from ?? ''}
            onChange={(event) => handleInput('from', event.target.value)}
          />
        </label>

        <label className="form__field">
          <span>To date</span>
          <input
            type="date"
            value={filters.to ?? ''}
            onChange={(event) => handleInput('to', event.target.value)}
          />
        </label>

        <label className="form__field">
          <span>Page size</span>
          <select value={filters.size} onChange={(event) => handleInput('size', event.target.value)}>
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
};
