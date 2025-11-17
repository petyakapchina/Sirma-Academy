import { FormEvent, useState } from 'react';
import type { Category, CategoryCreateRequest, TransactionKind } from '../lib/api';

interface CategoryFormProps {
  onCreate: (request: CategoryCreateRequest) => Promise<Category>;
  isSubmitting?: boolean;
}

const CATEGORY_TYPES: TransactionKind[] = ['EXPENSE', 'INCOME'];

const initialFormState = (): CategoryCreateRequest & { color?: string } => ({
  name: '',
  type: 'EXPENSE',
  color: '',
});

export const CategoryForm = ({ onCreate, isSubmitting = false }: CategoryFormProps) => {
  const [formState, setFormState] = useState(initialFormState);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (field: keyof CategoryCreateRequest | 'color', value: string) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!formState.name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      await onCreate({
        name: formState.name.trim(),
        type: formState.type,
        color: formState.color?.trim() || undefined,
      });
      setSuccess('Category added.');
      setFormState(initialFormState());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add category');
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <header className="form__header">
        <div>
          <h2>Add Category</h2>
          <p className="form__subtitle">Create a custom category to organise your spending.</p>
        </div>
        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Add Category'}
        </button>
      </header>

      <div className="form__grid">
        <label className="form__field">
          <span>Name</span>
          <input
            type="text"
            value={formState.name}
            onChange={(event) => handleChange('name', event.target.value)}
            placeholder="e.g. Subscriptions"
            required
          />
        </label>

        <label className="form__field">
          <span>Type</span>
          <select value={formState.type} onChange={(event) => handleChange('type', event.target.value)}>
            {CATEGORY_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="form__field">
          <span>Color (optional)</span>
          <input
            type="text"
            value={formState.color ?? ''}
            onChange={(event) => handleChange('color', event.target.value)}
            placeholder="#10b981"
            maxLength={32}
          />
        </label>
      </div>

      {error && <p className="form__error">{error}</p>}
      {success && <p className="form__success">{success}</p>}
    </form>
  );
};
