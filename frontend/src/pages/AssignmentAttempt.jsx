import React, { useState, useEffect } from 'react';
import { assignmentAPI, queryAPI, hintAPI } from '../api/client';
import SQLEditor from '../components/SQLEditor';
import QueryResults from '../components/QueryResults';
import SampleDataViewer from '../components/SampleDataViewer';
import HintPanel from '../components/HintPanel';

function AssignmentAttempt({ assignmentId, onBack }) {
  const [assignment, setAssignment] = useState(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [executionError, setExecutionError] = useState(null);
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        const response = await assignmentAPI.getById(assignmentId);
        setAssignment(response.data.data);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch assignment:', err);
      }
    };

    fetchAssignment();
  }, [assignmentId]);

  const handleExecuteQuery = async () => {
    if (!query.trim()) {
      setExecutionError('Please write a SQL query first');
      return;
    }

    try {
      setLoading(true);
      setExecutionError(null);
      const response = await queryAPI.execute(query, assignmentId);
      setResults(response.data.data);
    } catch (err) {
      setExecutionError(err.message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGetHint = async () => {
    if (!assignment) return;

    try {
      setHintLoading(true);
      const response = await hintAPI.generate(assignment.description, query);
      setHint(response.data.data.hint);
    } catch (err) {
      // Show user-friendly error messages
      let errorMsg = 'Failed to get hint. Please try again.';
      
      if (err.message === 'Request failed with status code 429') {
        errorMsg = 'Hints are temporarily unavailable. Please wait a moment and try again.';
      } else if (err.message === 'Request failed with status code 504') {
        errorMsg = 'Hint request timed out. Please try again.';
      } else if (err.message === 'Request failed with status code 401') {
        errorMsg = 'Hint service authentication failed. Please contact support.';
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setHint(errorMsg);
    } finally {
      setHintLoading(false);
    }
  };

  if (error) {
    return (
      <div className="assignment-attempt assignment-attempt--error">
        <button className="assignment-attempt__back-btn" onClick={onBack}>
          ← Back
        </button>
        <p>Error: {error}</p>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="assignment-attempt assignment-attempt--loading">
        <p>Loading assignment...</p>
      </div>
    );
  }

  return (
    <div className="assignment-attempt">
      <header className="assignment-attempt__header">
        <button className="assignment-attempt__back-btn" onClick={onBack}>
          ← Back to Assignments
        </button>
        <div className="assignment-attempt__title-section">
          <h1 className="assignment-attempt__title">{assignment.title}</h1>
          <span className={`assignment-attempt__difficulty difficulty--${assignment.difficulty?.toLowerCase()}`}>
            {assignment.difficulty}
          </span>
        </div>
      </header>

      <main className="assignment-attempt__main">
        {/* Question Panel */}
        <section className="assignment-attempt__panel assignment-attempt__question-panel">
          <h2 className="assignment-attempt__panel-title">Question</h2>
          <div className="assignment-attempt__question-content">
            <p>{assignment.description}</p>
            {assignment.rules && (
              <div className="assignment-attempt__rules">
                <h3>Rules & Constraints</h3>
                <ul>
                  {assignment.rules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Sample Data Panel */}
        <section className="assignment-attempt__panel assignment-attempt__data-panel">
          <h2 className="assignment-attempt__panel-title">Sample Data</h2>
          <SampleDataViewer tables={assignment.tables} sampleData={assignment.sampleData} />
        </section>

        {/* SQL Editor Panel */}
        <section className="assignment-attempt__panel assignment-attempt__editor-panel">
          <h2 className="assignment-attempt__panel-title">SQL Editor</h2>
          <SQLEditor value={query} onChange={setQuery} />
          <div className="assignment-attempt__editor-actions">
            <button
              className="assignment-attempt__execute-btn btn-primary"
              onClick={handleExecuteQuery}
              disabled={loading}
            >
              {loading ? 'Executing...' : 'Execute Query'}
            </button>
            <button
              className="assignment-attempt__hint-btn btn-secondary"
              onClick={handleGetHint}
              disabled={hintLoading}
            >
              {hintLoading ? 'Getting Hint...' : 'Get Hint'}
            </button>
          </div>
        </section>

        {/* Results Panel */}
        <section className="assignment-attempt__panel assignment-attempt__results-panel">
          <h2 className="assignment-attempt__panel-title">Results</h2>
          {executionError && (
            <div className="assignment-attempt__error-box">
              <p className="assignment-attempt__error-title">Query Error</p>
              <p className="assignment-attempt__error-message">{executionError}</p>
            </div>
          )}
          {results && <QueryResults data={results} />}
          {!results && !executionError && (
            <p className="assignment-attempt__placeholder">Execute a query to see results</p>
          )}
        </section>

        {/* Hint Panel */}
        {hint && (
          <section className="assignment-attempt__panel assignment-attempt__hint-panel">
            <h2 className="assignment-attempt__panel-title">Hint</h2>
            <div className="assignment-attempt__hint-content">
              <p>{hint}</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AssignmentAttempt;
