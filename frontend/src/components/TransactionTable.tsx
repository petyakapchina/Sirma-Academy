import type { Transaction } from '../lib/api';

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export const TransactionTable = ({ transactions, isLoading = false }: TransactionTableProps) => {
  if (!transactions.length && !isLoading) {
    return (
      <div className="card empty-state">
        <h3>No transactions yet</h3>
        <p>Load data or create a new entry to see it listed here.</p>
      </div>
    );
  }

  return (
    <div className="card table-container">
      {isLoading && (
        <div className="table__status">Loading transactions…</div>
      )}
      <div className="table-wrapper">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td data-label="Date">{transaction.transactionDate}</td>
                <td data-label="Type">
                  <span className={`pill pill--${transaction.type.toLowerCase()}`}>
                    {transaction.type}
                  </span>
                </td>
                <td data-label="Amount">
                  €{(typeof transaction.amount === 'number'
                    ? transaction.amount
                    : Number(transaction.amount || 0)
                  ).toFixed(2)}
                </td>
                <td data-label="Category">
                  <span title={transaction.categoryCode}>
                    {transaction.categoryName || transaction.categoryCode}
                  </span>
                </td>
                <td data-label="Notes">{transaction.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
