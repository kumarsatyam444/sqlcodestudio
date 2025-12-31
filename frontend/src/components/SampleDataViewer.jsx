import React, { useState } from 'react';

function SampleDataViewer({ tables = [], sampleData = [] }) {
  const [selectedTableIdx, setSelectedTableIdx] = useState(0);

  if (!tables || tables.length === 0) {
    return (
      <div className="sample-data-viewer sample-data-viewer--empty">
        <p>No sample data available</p>
      </div>
    );
  }

  const selectedTable = tables[selectedTableIdx];
  const selectedSampleData = sampleData[selectedTableIdx];

  return (
    <div className="sample-data-viewer">
      {/* Table Tabs */}
      {tables.length > 1 && (
        <div className="sample-data-viewer__tabs">
          {tables.map((table, idx) => (
            <button
              key={idx}
              className={`sample-data-viewer__tab ${
                idx === selectedTableIdx ? 'sample-data-viewer__tab--active' : ''
              }`}
              onClick={() => setSelectedTableIdx(idx)}
            >
              {table.name}
            </button>
          ))}
        </div>
      )}

      {/* Table Schema */}
      {selectedTable && (
        <div className="sample-data-viewer__schema">
          <h3 className="sample-data-viewer__schema-title">{selectedTable.name} Schema</h3>
          <div className="sample-data-viewer__columns">
            {selectedTable.columns && selectedTable.columns.map(col => (
              <div key={col.name} className="sample-data-viewer__column">
                <span className="sample-data-viewer__column-name">{col.name}</span>
                <span className="sample-data-viewer__column-type">{col.type}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sample Data */}
      {selectedSampleData && selectedSampleData.length > 0 && (
        <div className="sample-data-viewer__data">
          <h3 className="sample-data-viewer__data-title">Sample Rows</h3>
          <div className="sample-data-viewer__table-wrapper">
            <table className="sample-data-viewer__table">
              <thead>
                <tr>
                  {selectedTable.columns &&
                    selectedTable.columns.map(col => (
                      <th key={col.name}>{col.name}</th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {selectedSampleData.slice(0, 5).map((row, idx) => (
                  <tr key={idx}>
                    {selectedTable.columns &&
                      selectedTable.columns.map(col => (
                        <td key={`${idx}-${col.name}`}>
                          {row[col.name] === null ? (
                            <span className="sample-data-viewer__null">NULL</span>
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
          {selectedSampleData.length > 5 && (
            <p className="sample-data-viewer__note">
              Showing 5 of {selectedSampleData.length} sample rows
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default SampleDataViewer;
