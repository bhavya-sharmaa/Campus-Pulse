import React from 'react';

function ScheduleClassCard({
  cls,
  day,
  isEditingNote,
  onToggleCompleted,
  onStartEditNote,
  onDeleteClass,
}) {
  return (
    <div className={`class-item ${cls.completed ? 'completed' : ''}`}>
      <div className="class-item-header">
        <button
          type="button"
          role="checkbox"
          aria-checked={Boolean(cls.completed)}
          aria-label={`Mark ${cls.subject} as ${cls.completed ? 'incomplete' : 'complete'}`}
          className={`class-checkbox ${cls.completed ? 'checked' : ''}`}
          onClick={() => onToggleCompleted(day, cls.id)}
          title="Mark period as complete"
        >
          {cls.completed && '✓'}
        </button>

        <div className="class-info">
          <h4 className="class-name">{cls.subject}</h4>
          <div className="class-meta">
            <span>🕒 Period {cls.period} ({cls.time})</span>
            <span>📍 Room {cls.room}</span>
            <span>👤 Prof. {cls.teacher}</span>
          </div>
        </div>

        <div className="class-item-actions">
          <button
            type="button"
            onClick={() => onStartEditNote(cls)}
            className={`class-note-toggle-btn ${cls.note ? 'has-note' : ''}`}
            title="Attach notes or agenda"
            aria-label={`${cls.note ? 'Edit' : 'Add'} note for ${cls.subject}`}
          >
            📝 {cls.note ? 'Edit Note' : 'Add Note'}
          </button>

          <button
            type="button"
            onClick={() => onDeleteClass(day, cls.id, cls.subject)}
            className="class-delete-btn"
            title="Delete class from schedule"
            aria-label={`Delete ${cls.subject}`}
          >
            🗑️
          </button>
        </div>
      </div>

      {cls.note && !isEditingNote && (
        <div className="class-note-display">
          💡 Note: {cls.note}
        </div>
      )}
    </div>
  );
}

export default React.memo(ScheduleClassCard);
