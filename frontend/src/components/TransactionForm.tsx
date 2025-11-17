import { FormEvent, useEffect, useState } from 'react';
import type { Category, TransactionCreateRequest, TransactionKind } from '../lib/api';

interface TransactionFormProps {
  onSubmit: (request: TransactionCreateRequest) => Promise<void> | void;
  isSubmitting?: boolean;
  categories: Category[];
}

type TransactionFormState = {
  categoryCode: string | undefined;
  type: TransactionKind;
  amount: string;
  transactionDate: string;
  notes: string;
};

const TRANSACTION_TYPES: TransactionKind[] = ['INCOME', 'EXPENSE'];

const initialState = (defaultCategory: string | undefined = undefined): TransactionFormState => ({
  categoryCode: defaultCategory,
  type: 'EXPENSE',
  amount: '',
  transactionDate: new Date().toISOString().slice(0, 10),
  notes: '',
});

export const TransactionForm = ({ onSubmit, isSubmitting = false, categories }: TransactionFormProps) => {
  const [formState, setFormState] = useState<TransactionFormState>(() =>
    initialState(categories[0]?.code),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length === 0) {
      return;
    }
    setFormState((prev) => ({
      ...prev,
      categoryCode: prev.categoryCode && categories.some((c) => c.code === prev.categoryCode)
        ? prev.categoryCode
        : categories[0]?.code,
    }));
  }, [categories]);

  const handleFieldChange = (field: Exclude<keyof TransactionFormState, 'categoryCode'>, value: string) => {
    setFormState((prev) => {
      const next = {
        ...prev,
        [field]: value,
      } as TransactionFormState;
      return next;
    });
  };

  const handleCategoryChange = (value: string) => {
    setFormState((prev) => ({
      ...prev,
      categoryCode: value === '' ? undefined : value.toLowerCase(),
      type: 'EXPENSE',
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (categories.length === 0) {
      setError('Categories are still loading. Try again in a moment.');
      return;
    }

    if (!formState.categoryCode) {
      setError('Please select a category.');
      return;
    }

    const amount = Number(formState.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    if (!formState.transactionDate) {
      setError('Date is required.');
      return;
    }

    const payload: TransactionCreateRequest = {
      categoryCode: formState.categoryCode.trim().toLowerCase(),
      type: formState.type,
      amount,
      transactionDate: formState.transactionDate,
      notes: formState.notes.trim() ? formState.notes.trim() : undefined,
    };

    try {
      await onSubmit(payload);
      setFormState(initialState(categories[0]?.code));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transaction');
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <header className="form__header">
        <div>
          <h2>Add Transaction</h2>
          <p className="form__subtitle">Log a new income or expense entry. Currency defaults to EUR.</p>
          {categories.length === 0 && (
            <p className="form__hint">Categories are loading. Please wait a moment.</p>
          )}
        </div>
        <button type="submit" className="btn" disabled={isSubmitting || categories.length === 0}>
          {isSubmitting ? 'Saving…' : 'Save Entry'}
        </button>
      </header>

      <div className="form__grid">
        <label className="form__field">
          <span>Category</span>
          <select
            value={formState.categoryCode ?? ''}
            onChange={(event) => handleCategoryChange(event.target.value)}
            disabled={categories.length === 0}
            required
          >
            {categories.map((category) => (
              <option key={category.code} value={category.code}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form__field">
          <span>Type</span>
          <select value={formState.type} onChange={(event) => handleFieldChange('type', event.target.value as TransactionKind)}>
            {TRANSACTION_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="form__field">
          <span>Amount (EUR)</span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={formState.amount}
            onChange={(event) => handleFieldChange('amount', event.target.value)}
            required
          />
        </label>

        <label className="form__field">
          <span>Date</span>
          <input
            type="date"
            value={formState.transactionDate}
            onChange={(event) => handleFieldChange('transactionDate', event.target.value)}
            required
          />
        </label>
      </div>

      <label className="form__field">
        <span>Notes (optional)</span>
        <textarea
          rows={3}
          value={formState.notes}
          onChange={(event) => handleFieldChange('notes', event.target.value)}
          placeholder="Add context such as receipts or reasoning"
        />
      </label>

      {error && <p className="form__error">{error}</p>}
    </form>
  );
};
