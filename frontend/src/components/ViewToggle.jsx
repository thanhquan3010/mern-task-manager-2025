import React from 'react';
import './ViewToggle.css';

const ViewToggle = ({ currentView, onViewChange }) => {
  const views = [
    { id: 'list', icon: '📋', label: 'List' },
    { id: 'grid', icon: '⊞', label: 'Grid' },
    { id: 'kanban', icon: '📌', label: 'Kanban' }
  ];

  return (
    <div className="view-toggle">
      <span className="view-label">View:</span>
      <div className="view-buttons">
        {views.map((view) => (
          <button
            key={view.id}
            className={`view-button ${currentView === view.id ? 'active' : ''}`}
            onClick={() => onViewChange(view.id)}
            title={view.label}
            aria-label={`Switch to ${view.label} view`}
          >
            <span className="view-icon">{view.icon}</span>
            <span className="view-text">{view.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ViewToggle;
