import React from 'react';

function HintPanel({ hint }) {
  return (
    <div className="hint-panel">
      <div className="hint-panel__content">
        <p className="hint-panel__text">{hint}</p>
      </div>
      <div className="hint-panel__note">
        <p>💡 Remember: This hint guides your thinking, not the solution!</p>
      </div>
    </div>
  );
}

export default HintPanel;
