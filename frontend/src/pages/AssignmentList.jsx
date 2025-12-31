import React, { useState, useEffect } from 'react';
import { assignmentAPI } from '../api/client';
import AssignmentCard from '../components/AssignmentCard';

function AssignmentList({ onSelectAssignment }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const response = await assignmentAPI.getAll();
        setAssignments(response.data.data || []);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch assignments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  return (
    <div className="assignment-list">
      <header className="assignment-list__header">
        <h1 className="assignment-list__title">CipherSQLStudio</h1>
        <p className="assignment-list__subtitle">Master SQL Through Interactive Challenges</p>
      </header>

      <main className="assignment-list__main">
        {loading && (
          <div className="assignment-list__loading">
            <p>Loading assignments...</p>
          </div>
        )}

        {error && (
          <div className="assignment-list__error">
            <p>Error: {error}</p>
            <p className="assignment-list__error-hint">Make sure the backend is running on port 5000</p>
          </div>
        )}

        {!loading && !error && assignments.length === 0 && (
          <div className="assignment-list__empty">
            <p>No assignments found. Please create some in the database.</p>
          </div>
        )}

        {!loading && !error && assignments.length > 0 && (
          <div className="assignment-list__grid">
            {assignments.map(assignment => (
              <AssignmentCard
                key={assignment._id}
                assignment={assignment}
                onClick={() => onSelectAssignment(assignment._id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default AssignmentList;
