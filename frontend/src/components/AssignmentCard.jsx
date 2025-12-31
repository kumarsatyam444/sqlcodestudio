import React from 'react';

function AssignmentCard({ assignment, onClick }) {
  return (
    <button className="assignment-card" onClick={onClick}>
      <div className="assignment-card__content">
        <h3 className="assignment-card__title">{assignment.title}</h3>
        <p className="assignment-card__description">{assignment.description}</p>
        <div className="assignment-card__footer">
          <span className={`assignment-card__difficulty difficulty--${assignment.difficulty?.toLowerCase()}`}>
            {assignment.difficulty}
          </span>
        </div>
      </div>
    </button>
  );
}

export default AssignmentCard;
