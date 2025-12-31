import React, { useState, useEffect } from 'react';
import AssignmentList from './pages/AssignmentList';
import AssignmentAttempt from './pages/AssignmentAttempt';

function App() {
  const [currentPage, setCurrentPage] = useState('list');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);

  const handleSelectAssignment = (id) => {
    setSelectedAssignmentId(id);
    setCurrentPage('attempt');
  };

  const handleBackToList = () => {
    setCurrentPage('list');
    setSelectedAssignmentId(null);
  };

  return (
    <div className="app">
      {currentPage === 'list' ? (
        <AssignmentList onSelectAssignment={handleSelectAssignment} />
      ) : (
        <AssignmentAttempt
          assignmentId={selectedAssignmentId}
          onBack={handleBackToList}
        />
      )}
    </div>
  );
}

export default App;
