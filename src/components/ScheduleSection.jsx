import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addClass,
  deleteClass,
  toggleClassCompleted,
  saveClassNote,
  resetTimetable,
  setSelectedDay,
  setViewMode,
  setStatusFilter,
} from '../store/scheduleSlice';
import { useToast } from '../context/useToast';
import Modal from './ui/Modal';
import ConfirmModal from './ui/ConfirmModal';
import ErrorBoundary from './ui/ErrorBoundary';
import PageLoader from './ui/PageLoader';
import { InputField, SelectField, TextareaField } from './ui/FormField';
import ScheduleClassCard from './schedule/ScheduleClassCard';
import ScheduleMatrixView from './schedule/ScheduleMatrixView';
import { ENV } from '../config/env';

// Lazy-load ExamsCorner only when the user opens the Exams & Viva Corner tab
const ExamsCorner = lazy(() => import('./ExamsCorner'));

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const createInitialClassForm = (day) => ({
  day,
  period: 'Special Period',
  time: '06:30 PM - 08:00 PM',
  subject: '',
  room: 'MB-502',
  teacher: '',
  note: '',
});

export default function ScheduleSection() {
  const dispatch = useDispatch();
  const { timetable, selectedDay, viewMode, statusFilter } = useSelector(
    (state) => state.schedule
  );

  const toast = useToast();

  // Class note editing state
  const [editingClassId, setEditingClassId] = useState(null);
  const [noteText, setNoteText] = useState('');

  // Add class modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClassData, setNewClassData] = useState(() => createInitialClassForm(selectedDay));
  const [formErrors, setFormErrors] = useState({});

  // Accessible confirmation dialog state (replaces window.confirm)
  const [confirmState, setConfirmState] = useState(null);

  // Memoize progress across all weekdays
  const dayProgressMap = useMemo(() => {
    const progress = {};
    DAYS.forEach((day) => {
      const dayClasses = timetable[day] || [];
      if (dayClasses.length === 0) {
        progress[day] = 100;
      } else {
        const completed = dayClasses.filter((c) => c.completed).length;
        progress[day] = Math.round((completed / dayClasses.length) * 100);
      }
    });
    return progress;
  }, [timetable]);

  // Memoize filtered classes for the selected day
  const activeClasses = useMemo(() => {
    return (timetable[selectedDay] || []).filter((cls) => {
      if (statusFilter === 'pending') return !cls.completed;
      if (statusFilter === 'completed') return cls.completed;
      return true;
    });
  }, [timetable, selectedDay, statusFilter]);

  const targetEditingClass = useMemo(() => {
    if (!editingClassId) return null;
    return (timetable[selectedDay] || []).find((c) => c.id === editingClassId) || null;
  }, [timetable, selectedDay, editingClassId]);

  const handleOpenAddModal = useCallback(() => {
    setNewClassData(createInitialClassForm(selectedDay));
    setFormErrors({});
    setIsAddModalOpen(true);
  }, [selectedDay]);

  const handleCloseAddModal = useCallback(() => {
    setIsAddModalOpen(false);
  }, []);

  const handleCancelConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const handleToggleCompleted = useCallback(
    (day, classId) => {
      dispatch(toggleClassCompleted({ day, classId }));
    },
    [dispatch]
  );

  const handleStartEditNote = useCallback((cls) => {
    setEditingClassId(cls.id);
    setNoteText(cls.note || '');
  }, []);

  const handleSaveNote = useCallback(
    (day, classId) => {
      dispatch(saveClassNote({ day, classId, note: noteText.trim() }));
      toast.success('Session note saved!');
      setEditingClassId(null);
      setNoteText('');
    },
    [dispatch, noteText, toast]
  );

  const handleAddClassSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errors = {};

      if (!newClassData.subject.trim()) {
        errors.subject = 'Subject name is required.';
      } else if (newClassData.subject.trim().length < 2) {
        errors.subject = 'Subject must be at least 2 characters.';
      }

      if (!newClassData.room.trim()) {
        errors.room = 'Classroom / Lab venue is required.';
      }

      if (!newClassData.teacher.trim()) {
        errors.teacher = 'Teacher or instructor name is required.';
      }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        toast.error('Please complete all required fields.');
        return;
      }

      dispatch(
        addClass({
          day: newClassData.day,
          classData: {
            period: newClassData.period.trim() || 'Special Period',
            time: newClassData.time.trim() || 'TBA',
            subject: newClassData.subject.trim(),
            room: newClassData.room.trim(),
            teacher: newClassData.teacher.trim(),
            note: newClassData.note.trim(),
          },
        })
      );
      if (newClassData.day !== selectedDay) {
        dispatch(setSelectedDay(newClassData.day));
      }
      toast.success(`Session added to ${newClassData.day}!`);

      setIsAddModalOpen(false);
      setNewClassData(createInitialClassForm(newClassData.day));
      setFormErrors({});
    },
    [dispatch, newClassData, selectedDay, toast]
  );

  const handleRequestDeleteClass = useCallback((day, classId, subject) => {
    setConfirmState({
      type: 'delete',
      day,
      classId,
      subject,
      title: '🗑️ Delete Class Session',
      message: `Are you sure you want to delete "${subject}" from ${day}'s schedule?`,
      confirmLabel: 'Delete Session',
    });
  }, []);

  const handleRequestResetTimetable = useCallback(() => {
    setConfirmState({
      type: 'reset',
      title: '🔄 Reset Timetable',
      message: `Reset timetable back to the standard ${ENV.CLASS_GROUP} college schedule? Any custom classes or notes will be cleared.`,
      confirmLabel: 'Reset Timetable',
    });
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      dispatch(deleteClass({ day: confirmState.day, classId: confirmState.classId }));
      if (editingClassId === confirmState.classId) {
        setEditingClassId(null);
        setNoteText('');
      }
      toast.info(`Deleted "${confirmState.subject}" from ${confirmState.day}.`);
    } else if (confirmState.type === 'reset') {
      dispatch(resetTimetable());
      setEditingClassId(null);
      setNoteText('');
      toast.info('Schedule reset to default university timetable.');
    }
    setConfirmState(null);
  }, [confirmState, dispatch, editingClassId, toast]);

  return (
    <div className="schedule-section-wrapper">
      {/* Top Header & Global Controls */}
      <div className="schedule-header-controls">
        <div className="section-header schedule-section-header">
          <h2 className="section-title">Academic Schedule & Event Planner</h2>
          <p className="section-subtitle">
            Manage your weekly class timetable for <strong>{ENV.CLASS_GROUP}</strong>, book campus office hours, or add club movie screenings.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="schedule-action-bar">
          <button
            type="button"
            className="btn-submit btn-sm"
            onClick={handleOpenAddModal}
          >
            ➕ Add Class / Session
          </button>

          <button
            type="button"
            className="contact-action-btn btn-sm"
            onClick={handleRequestResetTimetable}
            title="Reset to default college schedule"
          >
            🔄 Reset
          </button>
        </div>
      </div>

      {/* Primary View Switcher Tabs */}
      <div className="view-switcher-container" role="tablist" aria-label="Schedule Views">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'daily'}
          onClick={() => dispatch(setViewMode('daily'))}
          className={`view-switcher-btn ${viewMode === 'daily' ? 'active' : ''}`}
        >
          📋 Daily Timeline
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'grid'}
          onClick={() => dispatch(setViewMode('grid'))}
          className={`view-switcher-btn ${viewMode === 'grid' ? 'active' : ''}`}
        >
          🗓️ Matrix Grid
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'exams'}
          onClick={() => dispatch(setViewMode('exams'))}
          className={`view-switcher-btn ${viewMode === 'exams' ? 'active' : ''}`}
        >
          🎓 Exams & Viva Corner
        </button>
      </div>

      {/* VIEW 1: Daily Timeline */}
      {viewMode === 'daily' && (
        <div className="schedule-container">
          <div>
            {/* Day Selector Pills */}
            <div className="category-tabs schedule-tabs">
              {DAYS.map((day) => {
                const prog = dayProgressMap[day] ?? 0;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selectedDay === day}
                    className={`category-tab ${selectedDay === day ? 'active' : ''}`}
                    onClick={() => {
                      dispatch(setSelectedDay(day));
                      setEditingClassId(null);
                    }}
                  >
                    <span>{day}</span>
                    <span className="tab-progress-badge">{prog}%</span>
                  </button>
                );
              })}
            </div>

            {/* Timeline Filter and Header */}
            <div className="schedule-header-row">
              <div>
                <h3 className="schedule-day-title">{selectedDay}'s Timeline</h3>
                <span className="progress-pill-badge">
                  Progress: {dayProgressMap[selectedDay] ?? 0}% Done
                </span>
              </div>

              {/* Status Filter */}
              <div className="timeline-filter-pills">
                <button
                  type="button"
                  aria-pressed={statusFilter === 'all'}
                  className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => dispatch(setStatusFilter('all'))}
                >
                  All ({timetable[selectedDay]?.length || 0})
                </button>
                <button
                  type="button"
                  aria-pressed={statusFilter === 'pending'}
                  className={`filter-pill ${statusFilter === 'pending' ? 'active' : ''}`}
                  onClick={() => dispatch(setStatusFilter('pending'))}
                >
                  Pending
                </button>
                <button
                  type="button"
                  aria-pressed={statusFilter === 'completed'}
                  className={`filter-pill ${statusFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => dispatch(setStatusFilter('completed'))}
                >
                  Done
                </button>
              </div>
            </div>

            {/* Class Cards List */}
            <div className="class-list schedule-class-list">
              {activeClasses.length > 0 ? (
                activeClasses.map((cls) => (
                  <ScheduleClassCard
                    key={cls.id}
                    cls={cls}
                    day={selectedDay}
                    isEditingNote={editingClassId === cls.id}
                    onToggleCompleted={handleToggleCompleted}
                    onStartEditNote={handleStartEditNote}
                    onDeleteClass={handleRequestDeleteClass}
                  />
                ))
              ) : (
                <div className="glass-card empty-detail-state">
                  <span className="empty-icon" aria-hidden="true">🏖️</span>
                  <h3>No Classes for {selectedDay}</h3>
                  <p>
                    {statusFilter !== 'all'
                      ? `No classes matching the "${statusFilter}" filter.`
                      : 'Enjoy your free day or add custom study sessions!'}
                  </p>
                  <div className="empty-actions-row">
                    {statusFilter !== 'all' && (
                      <button
                        type="button"
                        className="btn-retry"
                        onClick={() => dispatch(setStatusFilter('all'))}
                      >
                        Show All Classes
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-submit btn-sm"
                      onClick={handleOpenAddModal}
                    >
                      + Add Session to {selectedDay}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Class Note Editor */}
          <div className="glass-card note-editor-panel">
            <h3 className="note-editor-title">✍️ Task & Notes Scheduler</h3>

            {targetEditingClass ? (
              <div className="note-editor-form">
                <div>
                  <div className="note-target-label">Target Session</div>
                  <div className="note-target-subject">{targetEditingClass.subject}</div>
                  <div className="note-target-meta">
                    Room {targetEditingClass.room} • {targetEditingClass.time}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="class-note-input" className="form-label">
                    Write Note / Task (e.g. Assignment deadline, Quiz prep):
                  </label>
                  <textarea
                    id="class-note-input"
                    rows={4}
                    className="form-input note-textarea"
                    placeholder="e.g. Submit project reports by Thursday evening class."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                </div>

                <div className="note-editor-actions">
                  <button
                    type="button"
                    onClick={() => handleSaveNote(selectedDay, targetEditingClass.id)}
                    className="btn-submit note-save-btn"
                  >
                    Save Note
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClassId(null);
                      setNoteText('');
                    }}
                    className="contact-action-btn note-cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="note-editor-empty-state">
                <span className="note-empty-icon" aria-hidden="true">📌</span>
                <h4 className="note-empty-title">Select a Class</h4>
                <p className="note-empty-desc">
                  Click "Add Note" on any class in the timeline list to create custom agendas or assign project tasks to that specific session.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: Academic Grid Matrix */}
      {viewMode === 'grid' && <ScheduleMatrixView />}

      {/* VIEW 3: Academic Exams, Viva Boards & 3rd Party Nominal Roll (Lazy-loaded) */}
      {viewMode === 'exams' && (
        <ErrorBoundary>
          <Suspense fallback={<PageLoader label="Loading Exams & Viva Corner..." />}>
            <ExamsCorner />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* MODAL 1: Add Custom Class Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        title="➕ Add Custom Class or Study Session"
        footer={
          <div className="modal-actions-right">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCloseAddModal}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-submit"
              onClick={handleAddClassSubmit}
            >
              Save to Timetable
            </button>
          </div>
        }
      >
        <form onSubmit={handleAddClassSubmit} noValidate className="add-class-form">
          <div className="form-grid-2">
            <SelectField
              label="Select Day"
              value={newClassData.day}
              onChange={(e) => setNewClassData({ ...newClassData, day: e.target.value })}
              options={DAYS.map((d) => ({ value: d, label: d }))}
            />

            <InputField
              label="Period / Slot Name"
              placeholder="e.g. Period 7, Extra Lab, Hackathon"
              value={newClassData.period}
              onChange={(e) => setNewClassData({ ...newClassData, period: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Time Slot"
              placeholder="e.g. 06:30 PM - 08:00 PM"
              value={newClassData.time}
              onChange={(e) => setNewClassData({ ...newClassData, time: e.target.value })}
            />

            <InputField
              label="Subject / Topic"
              required
              placeholder="e.g. AI Deep Learning Workshop"
              value={newClassData.subject}
              error={formErrors.subject}
              onChange={(e) => {
                setNewClassData({ ...newClassData, subject: e.target.value });
                if (formErrors.subject) setFormErrors({ ...formErrors, subject: '' });
              }}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Classroom / Lab"
              required
              placeholder="e.g. MB-502 or Turing Lab-3"
              value={newClassData.room}
              error={formErrors.room}
              onChange={(e) => {
                setNewClassData({ ...newClassData, room: e.target.value });
                if (formErrors.room) setFormErrors({ ...formErrors, room: '' });
              }}
            />

            <InputField
              label="Instructor / Mentor"
              required
              placeholder="e.g. Dr. Neha / Self Study"
              value={newClassData.teacher}
              error={formErrors.teacher}
              onChange={(e) => {
                setNewClassData({ ...newClassData, teacher: e.target.value });
                if (formErrors.teacher) setFormErrors({ ...formErrors, teacher: '' });
              }}
            />
          </div>

          <TextareaField
            label="Notes / Prep Agenda (Optional)"
            placeholder="e.g. Bring laptop, read chapter 4 slides before class..."
            value={newClassData.note}
            onChange={(e) => setNewClassData({ ...newClassData, note: e.target.value })}
          />
        </form>
      </Modal>

      {/* MODAL 2: Accessible Confirmation Dialog */}
      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirm}
      />
    </div>
  );
}
