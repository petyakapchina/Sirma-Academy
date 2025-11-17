import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createCategory,
  createTransaction,
  fetchCategories,
  fetchTransactions,
  type Category,
  type CategoryCreateRequest,
  type Transaction,
  type TransactionCreateRequest,
  type TransactionPageResponse,
} from './lib/api';
import { TransactionFilters } from './components/TransactionFilters';
import { TransactionForm } from './components/TransactionForm';
import { TransactionTable } from './components/TransactionTable';
import { CategoryForm } from './components/CategoryForm';

interface FiltersState {
  from?: string;
  to?: string;
  categoryCode?: string;
  size: number;
}

const DEFAULT_FILTERS: FiltersState = {
  from: undefined,
  to: undefined,
  categoryCode: undefined,
  size: 20,
};

const App = () => {
  const [filters, setFilters] = useState<FiltersState>(DEFAULT_FILTERS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pageMeta, setPageMeta] = useState<Omit<TransactionPageResponse, 'items'>>({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: DEFAULT_FILTERS.size,
  });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadTransactions = useCallback(
    async (nextPage: number = pageIndex, overrideFilters?: FiltersState) => {
      const effectiveFilters = overrideFilters ?? filters;

      setLoading(true);
      setError(null);
      try {
        const response = await fetchTransactions({
          page: nextPage,
          size: effectiveFilters.size,
          from: effectiveFilters.from,
          to: effectiveFilters.to,
          categoryCode: effectiveFilters.categoryCode,
        });

        const normalisedItems = response.items.map((item) => ({
          ...item,
          amount: typeof item.amount === 'number' ? item.amount : Number(item.amount ?? 0),
        }));

        setTransactions(normalisedItems);
        setPageMeta({
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          page: response.page,
          size: response.size,
        });
        setPageIndex(response.page);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
        setTransactions([]);
        setPageMeta((prev) => ({ ...prev, totalElements: 0, totalPages: 0 }));
      } finally {
        setLoading(false);
      }
    },
    [filters, pageIndex],
  );

  const handleCreateTransaction = useCallback(
    async (payload: TransactionCreateRequest) => {
      setSubmitting(true);
      setError(null);
      setSuccessMessage(null);
      try {
        await createTransaction(payload);
        setSuccessMessage('Transaction saved successfully.');
        await loadTransactions(0);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create transaction');
        throw err; // let form handle
      } finally {
        setSubmitting(false);
      }
    },
    [loadTransactions],
  );

  const handleFiltersSubmit = useCallback(() => {
    setPageIndex(0);
    loadTransactions(0, filters);
  }, [filters, loadTransactions]);

  const handleFiltersReset = useCallback(() => {
    const resetFilters = { ...DEFAULT_FILTERS };
    setFilters(resetFilters);
    setPageIndex(0);
    setSuccessMessage(null);
    setError(null);
    loadTransactions(0, resetFilters);
  }, [loadTransactions]);

  const handleCreateCategory = useCallback(
    async (payload: CategoryCreateRequest) => {
      setCreatingCategory(true);
      setError(null);
      try {
        const category = await createCategory(payload);
        setCategories((prev) => {
          const filtered = prev.filter((item) => item.code !== category.code);
          return [...filtered, category]
            .filter((item) => !item.archived)
            .sort((a, b) => a.name.localeCompare(b.name));
        });
        return category;
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Failed to create category');
        }
        throw err;
      } finally {
        setCreatingCategory(false);
      }
    },
    [],
  );

  const canPaginate = useMemo(() => pageMeta.totalPages > 1, [pageMeta.totalPages]);
  const canGoPrev = useMemo(() => pageMeta.page > 0, [pageMeta.page]);
  const canGoNext = useMemo(() => pageMeta.page < pageMeta.totalPages - 1, [pageMeta.page, pageMeta.totalPages]);

  const handlePrev = () => {
    if (!canGoPrev) return;
    const previousPage = pageMeta.page - 1;
    setPageIndex(previousPage);
    loadTransactions(previousPage);
  };

  const handleNext = () => {
    if (!canGoNext) return;
    const nextPage = pageMeta.page + 1;
    setPageIndex(nextPage);
    loadTransactions(nextPage);
  };

  useEffect(() => {
    fetchCategories()
      .then((list) =>
        setCategories(list.filter((category) => !category.archived).sort((a, b) => a.name.localeCompare(b.name))),
      )
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load categories'));
  }, []);

  useEffect(() => {
    loadTransactions(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main>
      <header className="page-header">
        <div>
          <div className="badge">SmartBudget</div>
          <h1>Track transactions with ease</h1>
          <p>
            Use the controls below to create income/expense entries and review results in real time. All amounts
            are stored in EUR.
          </p>
        </div>
      </header>

      {error && (
        <div className="alert alert--error">
          <p>{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="alert alert--success">
          <p>{successMessage}</p>
        </div>
      )}

      <div className="layout-grid two-column">
        <div className="column">
          <TransactionFilters
            filters={filters}
            onFiltersChange={(updated) => setFilters(updated)}
            categories={categories}
            onSubmit={handleFiltersSubmit}
            onReset={handleFiltersReset}
            isLoading={loading}
          />
        </div>

        <div className="column">
          <TransactionForm
            onSubmit={handleCreateTransaction}
            isSubmitting={submitting}
            categories={categories}
          />
          <CategoryForm onCreate={handleCreateCategory} isSubmitting={creatingCategory} />
        </div>
      </div>

      <section className="section">
        <div className="section__header">
          <h2>Results</h2>
          <span className="section__meta">
            Showing {transactions.length} of {pageMeta.totalElements} entries
          </span>
        </div>

        <TransactionTable transactions={transactions} isLoading={loading} />

        {canPaginate && (
          <div className="pagination">
            <button className="btn ghost" onClick={handlePrev} disabled={!canGoPrev || loading}>
              Previous
            </button>
            <span>
              Page {pageMeta.page + 1} of {pageMeta.totalPages}
            </span>
            <button className="btn" onClick={handleNext} disabled={!canGoNext || loading}>
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default App;
