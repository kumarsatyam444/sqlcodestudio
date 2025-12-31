import React, { useState } from 'react';

function QueryResults({ data }) {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  if (!data || !data.rows || data.rows.length === 0) {
    return (
      <div className="query-results query-results--empty">
        <p>No results returned from query</p>
      </div>
    );
  }

  const columns = data.columns || [];
  const rows = data.rows || [];

  const handleSort = (columnName) => {
    if (sortColumn === columnName) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnName);
      setSortDirection('asc');
    }
  };

  const sortedRows = [...rows].sort((a, b) => {
    if (!sortColumn) return 0;

    const aVal = a[sortColumn];
    const bVal = b[sortColumn];

    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;

    if (typeof aVal === 'string') {
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  return (
    <div className="query-results">
      <div className="query-results__info">
        <p className="query-results__row-count">
          {rows.length} row{rows.length !== 1 ? 's' : ''} returned
        </p>
      </div>

      <div className="query-results__table-wrapper">
        <table className="query-results__table">
          <thead>
            <tr className="query-results__header-row">
              {columns.map(col => (
                <th
                  key={col.name}
                  className={`query-results__header-cell ${
                    sortColumn === col.name ? 'query-results__header-cell--sorted' : ''
                  }`}
                  onClick={() => handleSort(col.name)}
                >
                  <div className="query-results__header-content">
                    <span>{col.name}</span>
                    {sortColumn === col.name && (
                      <span className="query-results__sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row, rowIdx) => (
              <tr key={rowIdx} className="query-results__data-row">
                {columns.map(col => (
                  <td key={`${rowIdx}-${col.name}`} className="query-results__data-cell">
                    {row[col.name] === null ? (
                      <span className="query-results__null-value">NULL</span>
                    ) : (
                      String(row[col.name])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QueryResults;
