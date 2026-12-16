import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { UPCOMING_THEORY_EXAMS, VIVA_EVALUATIONS } from '../data/examsData';
import {
  fetchNominalRollThunk,
  setExamsTab,
  setRollSearchQuery,
  setBatchFilter,
  setEligibilityFilter,
} from '../store/examsSlice';
import { addClass } from '../store/scheduleSlice';
import { useToast } from '../context/useToast';
import Modal from './ui/Modal';
import { ENV } from '../config/env';

export default function ExamsCorner() {
  const dispatch = useDispatch();
  const toast = useToast();

  // Redux Global State
  const {
    nominalRoll,
    loading: loadingRoll,
    error: rollError,
    activeTab,
    searchQuery,
    batchFilter,
    eligibilityFilter,
  } = useSelector((state) => state.exams);

  // Admit Card Modal State (local modal preview state)
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const printTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (printTimerRef.current) {
        clearTimeout(printTimerRef.current);
      }
    };
  }, []);

  // Fetch Nominal Roll via Redux createAsyncThunk if not already cached
  useEffect(() => {
    if (!nominalRoll || nominalRoll.length === 0) {
      dispatch(fetchNominalRollThunk());
    }
  }, [dispatch, nominalRoll]);

  const loadNominalRoll = () => {
    dispatch(fetchNominalRollThunk());
  };

  // Filtered Nominal Roll (Derived from Redux state)
  const filteredNominalRoll = useMemo(() => {
    return (nominalRoll || []).filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNo.includes(searchQuery) ||
        student.seatNo.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesBatch =
        batchFilter === 'all' ||
        (batchFilter === 'batchA' && student.batch.includes('Batch A')) ||
        (batchFilter === 'batchB' && student.batch.includes('Batch B'));

      const matchesEligibility =
        eligibilityFilter === 'all' ||
        (eligibilityFilter === 'eligible' && student.attendance >= 75) ||
        (eligibilityFilter === 'detained' && student.attendance < 75);

      return matchesSearch && matchesBatch && matchesEligibility;
    });
  }, [nominalRoll, searchQuery, batchFilter, eligibilityFilter]);

  // Add exam to timetable via Redux scheduleSlice
  const handleAddExamToTimetable = (exam) => {
    dispatch(
      addClass({
        day: exam.targetDay,
        classData: {
          period: 'EXAM',
          time: exam.time,
          subject: `📝 [EXAM] ${exam.subject} (${exam.code})`,
          room: exam.room,
          teacher: 'Examination Invigilator',
          note: `Total Marks: ${exam.totalMarks} | Syllabus: ${exam.syllabus}`,
        },
      })
    );
    toast.success(`Exam "${exam.subject}" added to ${exam.targetDay} schedule!`);
  };

  // Add viva to timetable via Redux scheduleSlice
  const handleAddVivaToTimetable = (viva) => {
    dispatch(
      addClass({
        day: viva.targetDay,
        classData: {
          period: 'VIVA',
          time: viva.timeSlot,
          subject: `🔬 [VIVA] ${viva.subject}`,
          room: viva.venue,
          teacher: viva.evaluators,
          note: `Format: ${viva.format} | Batches: ${viva.batch}`,
        },
      })
    );
    toast.success(`Viva "${viva.subject}" added to ${viva.targetDay} schedule!`);
  };

  // Export / Print Nominal Roll handler
  const handlePrintNominalRoll = useCallback(() => {
    toast.success('Preparing official nominal roll print layout...');
    if (printTimerRef.current) {
      clearTimeout(printTimerRef.current);
    }
    printTimerRef.current = setTimeout(() => {
      window.print();
    }, 400);
  }, [toast]);

  return (
    <div className="exams-corner-wrapper">
      {/* Exams Corner Header */}
      <div className="exams-header-banner glass-card">
        <div className="exams-banner-left">
          <span className="exams-banner-icon">🎓</span>
          <div>
            <h3 className="exams-banner-title">
              Academic Examination Board & Viva Evaluations
            </h3>
            <p className="exams-banner-subtitle">
              Semester III (Autumn 2026) • Official Theory Datesheets, Practical Vivas, and 3rd Party Candidate Nominal Roll.
            </p>
          </div>
        </div>

        <div className="exams-stats-pills">
          <div className="stat-pill">
            <span className="stat-pill-num">{UPCOMING_THEORY_EXAMS.length}</span>
            <span className="stat-pill-txt">Theory Exams</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill-num">{VIVA_EVALUATIONS.length}</span>
            <span className="stat-pill-txt">Lab Vivas</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill-num">{nominalRoll.length || 20}</span>
            <span className="stat-pill-txt">Enrolled Candidates</span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="exams-nav-tabs" role="tablist" aria-label="Exams and Viva Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'theory'}
          className={`exams-tab-btn ${activeTab === 'theory' ? 'active' : ''}`}
          onClick={() => dispatch(setExamsTab('theory'))}
        >
          📝 Upcoming Theory Exams ({UPCOMING_THEORY_EXAMS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'vivas'}
          className={`exams-tab-btn ${activeTab === 'vivas' ? 'active' : ''}`}
          onClick={() => dispatch(setExamsTab('vivas'))}
        >
          🔬 Practical & Project Vivas ({VIVA_EVALUATIONS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'nominalRoll'}
          className={`exams-tab-btn ${activeTab === 'nominalRoll' ? 'active' : ''}`}
          onClick={() => dispatch(setExamsTab('nominalRoll'))}
        >
          📜 Official Nominal Roll (Live API)
        </button>
      </div>

      {/* TAB 1: Upcoming Theory Exams */}
      {activeTab === 'theory' && (
        <div className="theory-exams-container">
          <div className="exams-grid">
            {UPCOMING_THEORY_EXAMS.map((exam) => (
              <div key={exam.id} className="glass-card exam-card">
                <div className="exam-card-header">
                  <span className="exam-code-badge">{exam.code}</span>
                  <span className="exam-duration-badge">⏱️ {exam.duration}</span>
                </div>

                <h4 className="exam-subject-title">{exam.subject}</h4>
                <div className="exam-date-badge">📅 {exam.displayDate}</div>

                <div className="exam-meta-details">
                  <div className="exam-meta-row">
                    <span className="meta-key">🕒 Time:</span>
                    <span className="meta-val">{exam.time}</span>
                  </div>
                  <div className="exam-meta-row">
                    <span className="meta-key">📍 Venue:</span>
                    <span className="meta-val">{exam.room}</span>
                  </div>
                  <div className="exam-meta-row">
                    <span className="meta-key">💯 Max Marks:</span>
                    <span className="meta-val">{exam.totalMarks} Marks</span>
                  </div>
                </div>

                <div className="exam-syllabus-box">
                  <span className="syllabus-label">📖 Core Syllabus Coverage:</span>
                  <p className="syllabus-text">{exam.syllabus}</p>
                </div>

                <div className="exam-card-footer">
                  <button
                    className="btn-add-exam"
                    onClick={() => handleAddExamToTimetable(exam)}
                    title="Add this exam into your weekly class schedule"
                  >
                    + Add to {exam.targetDay} Schedule
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Practical Lab & Project Vivas */}
      {activeTab === 'vivas' && (
        <div className="vivas-container">
          <div className="vivas-grid">
            {VIVA_EVALUATIONS.map((viva) => (
              <div key={viva.id} className="glass-card viva-card">
                <div className="viva-card-top">
                  <div>
                    <span className="viva-code-tag">{viva.courseCode}</span>
                    <h4 className="viva-title">{viva.subject}</h4>
                  </div>
                  <span className="viva-date-pill">📅 {viva.date}</span>
                </div>

                <div className="viva-meta-grid">
                  <div className="viva-meta-item">
                    <span className="viva-meta-label">🕒 Time Slot:</span>
                    <span className="viva-meta-val">{viva.timeSlot}</span>
                  </div>
                  <div className="viva-meta-item">
                    <span className="viva-meta-label">📍 Lab Venue:</span>
                    <span className="viva-meta-val">{viva.venue}</span>
                  </div>
                  <div className="viva-meta-item">
                    <span className="viva-meta-label">👥 Target Batches:</span>
                    <span className="viva-meta-val">{viva.batch}</span>
                  </div>
                  <div className="viva-meta-item">
                    <span className="viva-meta-label">👨‍🏫 Evaluation Panel:</span>
                    <span className="viva-meta-val">{viva.evaluators}</span>
                  </div>
                </div>

                {/* Rubrics */}
                <div className="viva-rubrics-section">
                  <h5 className="rubrics-heading">Marking Rubrics (50 Marks Total)</h5>
                  <div className="rubrics-list">
                    {viva.rubrics.map((r, i) => (
                      <div key={i} className="rubric-item">
                        <span className="rubric-criteria">• {r.criteria}</span>
                        <span className="rubric-marks">{r.marks}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  className="btn-add-viva"
                  onClick={() => handleAddVivaToTimetable(viva)}
                >
                  + Add Viva to {viva.targetDay} Schedule
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Official Candidate Nominal Roll (Live 3rd Party API) */}
      {activeTab === 'nominalRoll' && (
        <div className="nominal-roll-section">
          {/* Controls Bar */}
          <div className="glass-card nominal-controls-bar">
            <div className="search-box roll-search">
              <span className="search-icon" aria-hidden="true">🔍</span>
              <input
                type="text"
                className="search-input"
                aria-label="Search nominal roll candidates"
                placeholder="Search by student name, roll no, desk..."
                value={searchQuery}
                onChange={(e) => dispatch(setRollSearchQuery(e.target.value))}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-search-btn"
                  aria-label="Clear nominal roll search"
                  onClick={() => dispatch(setRollSearchQuery(''))}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="roll-filter-group">
              <select
                className="sort-select"
                aria-label="Filter by batch"
                value={batchFilter}
                onChange={(e) => dispatch(setBatchFilter(e.target.value))}
              >
                <option value="all">All Batches</option>
                <option value="batchA">Batch A (Desk 01-10)</option>
                <option value="batchB">Batch B (Desk 11-20)</option>
              </select>

              <select
                className="sort-select"
                aria-label="Filter by attendance eligibility"
                value={eligibilityFilter}
                onChange={(e) => dispatch(setEligibilityFilter(e.target.value))}
              >
                <option value="all">All Eligibility</option>
                <option value="eligible">Eligible (&gt;= 75% Attendance)</option>
                <option value="detained">Attendance Shortage (&lt; 75%)</option>
              </select>

              <button
                type="button"
                className="btn-print-roll"
                onClick={handlePrintNominalRoll}
                title="Print or export candidate nominal roll"
              >
                🖨️ Print Sheet
              </button>

              <button
                type="button"
                className="contact-action-btn"
                onClick={loadNominalRoll}
                disabled={loadingRoll}
                title="Reload live dataset from 3rd party API"
              >
                🔄 Refresh API
              </button>
            </div>
          </div>

          {/* Loading Skeleton */}
          {loadingRoll && (
            <div className="glass-card skeleton-card">
              <div className="skeleton-line skeleton-title" />
              <div className="skeleton-line skeleton-sub" />
              <div className="skeleton-grid">
                <div className="skeleton-box" />
                <div className="skeleton-box" />
                <div className="skeleton-box" />
              </div>
            </div>
          )}

          {/* API Error */}
          {!loadingRoll && rollError && (
            <div className="glass-card api-error-card">
              <span className="error-icon">⚠️</span>
              <h4>Nominal Roll API Error</h4>
              <p>{rollError}</p>
              <button className="btn-retry" onClick={loadNominalRoll}>
                🔄 Retry Fetching
              </button>
            </div>
          )}

          {/* Nominal Roll Table */}
          {!loadingRoll && !rollError && (
            <div className="glass-card nominal-table-card">
              <div className="nominal-table-header">
                <div>
                  <h4 className="nominal-table-title">
                    Official Candidate Register • Group {ENV.CLASS_GROUP}
                  </h4>
                  <p className="nominal-table-sub">
                    Displaying {filteredNominalRoll.length} verified candidate profiles fetched via third-party REST API.
                  </p>
                </div>
                <span className="nominal-verified-badge">
                  ✓ Verified by Controller of Exams
                </span>
              </div>

              <div className="table-responsive">
                <table className="nominal-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Roll No & Reg No</th>
                      <th>Allocated Desk</th>
                      <th>Attendance</th>
                      <th>Eligibility Status</th>
                      <th>Viva Time Slot</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNominalRoll.length > 0 ? (
                      filteredNominalRoll.map((candidate) => {
                        const isEligible = candidate.attendance >= 75;
                        return (
                          <tr key={candidate.id} className="nominal-row">
                            <td className="candidate-cell">
                              <img
                                src={candidate.avatar}
                                alt={candidate.name}
                                className="candidate-avatar"
                              />
                              <div>
                                <span className="candidate-name">{candidate.name}</span>
                                <span className="candidate-group">{candidate.group} • {candidate.batch}</span>
                              </div>
                            </td>

                            <td className="font-mono roll-cell">
                              <div className="roll-bold">{candidate.rollNo}</div>
                              <span className="reg-sub">{candidate.registrationNo}</span>
                            </td>

                            <td>
                              <span className="seat-badge">{candidate.seatNo}</span>
                            </td>

                            <td>
                              <div className="attendance-cell">
                                <span className={`attendance-num ${isEligible ? 'att-good' : 'att-low'}`}>
                                  {candidate.attendance}%
                                </span>
                                <div className="mini-progress-bar">
                                  <div
                                    className={`mini-progress-fill ${isEligible ? 'fill-good' : 'fill-low'}`}
                                    style={{ width: `${candidate.attendance}%` }}
                                  />
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className={`eligibility-badge ${isEligible ? 'badge-eligible' : 'badge-detained'}`}>
                                {isEligible ? '🟢 Eligible' : '🔴 Shortage (<75%)'}
                              </span>
                            </td>

                            <td>
                              <span className="viva-slot-tag font-mono">
                                {candidate.vivaTimeSlot}
                              </span>
                            </td>

                            <td>
                              <button
                                className="btn-hallticket"
                                onClick={() => setSelectedCandidate(candidate)}
                                title="View official admit card / hall ticket"
                              >
                                🎫 Admit Card
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="no-candidates-td">
                          No candidates found matching "{searchQuery}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: Official Hall Ticket / Admit Card */}
      {selectedCandidate && (
        <Modal
          isOpen={Boolean(selectedCandidate)}
          onClose={() => setSelectedCandidate(null)}
          title="Official Examination Hall Ticket & Viva Admit Card"
          maxWidth="640px"
          footer={
            <div className="modal-actions-space-between">
              <span className="hallticket-stamp-txt">
                Authorized By: Chitkara Examination Board
              </span>
              <div className="modal-actions-right">
                <button
                  className="btn-secondary"
                  onClick={() => setSelectedCandidate(null)}
                >
                  Close
                </button>
                <button
                  className="btn-submit"
                  onClick={() => {
                    toast.success(`Printing Admit Card for ${selectedCandidate.name}...`);
                    window.print();
                  }}
                >
                  🖨️ Print Hall Ticket
                </button>
              </div>
            </div>
          }
        >
          <div className="hallticket-container">
            {/* Institution Header */}
            <div className="hallticket-header">
              <div className="hallticket-logo-row">
                <div className="hallticket-logo">⚡</div>
                <div>
                  <h3 className="hallticket-uni-name">CHITKARA UNIVERSITY</h3>
                  <p className="hallticket-board-title">
                    OFFICE OF THE CONTROLLER OF EXAMINATIONS
                  </p>
                  <span className="hallticket-session-tag">
                    End-Term / Viva Examination Hall Ticket • Autumn 2026
                  </span>
                </div>
              </div>
            </div>

            {/* Candidate Summary */}
            <div className="hallticket-body-grid">
              <div className="hallticket-avatar-col">
                <img
                  src={selectedCandidate.avatar}
                  alt={selectedCandidate.name}
                  className="hallticket-photo"
                />
                <span className="hallticket-photo-label">Official Candidate Photo</span>
              </div>

              <div className="hallticket-details-col">
                <div className="ht-field">
                  <span className="ht-label">Candidate Name:</span>
                  <span className="ht-val ht-bold">{selectedCandidate.name}</span>
                </div>
                <div className="ht-field">
                  <span className="ht-label">Roll Number:</span>
                  <span className="ht-val font-mono ht-bold">{selectedCandidate.rollNo}</span>
                </div>
                <div className="ht-field">
                  <span className="ht-label">Registration No:</span>
                  <span className="ht-val font-mono">{selectedCandidate.registrationNo}</span>
                </div>
                <div className="ht-field">
                  <span className="ht-label">Academic Group:</span>
                  <span className="ht-val">{selectedCandidate.group} • {selectedCandidate.batch}</span>
                </div>
                <div className="ht-field">
                  <span className="ht-label">Assigned Desk:</span>
                  <span className="ht-val ht-highlight">{selectedCandidate.seatNo}</span>
                </div>
                <div className="ht-field">
                  <span className="ht-label">Viva Time Slot:</span>
                  <span className="ht-val ht-highlight">{selectedCandidate.vivaTimeSlot}</span>
                </div>
              </div>
            </div>

            {/* Registered Courses Table */}
            <div className="hallticket-courses">
              <h5 className="ht-courses-title">Approved Examination Courses</h5>
              <table className="ht-courses-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Course Name</th>
                    <th>Eligibility</th>
                    <th>Invigilator Sign</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCandidate.registeredCourses.map((c) => (
                    <tr key={c.code}>
                      <td className="font-mono">{c.code}</td>
                      <td>{c.name}</td>
                      <td>
                        <span className="ht-status-badge">
                          {selectedCandidate.attendance >= 75 ? 'ELIGIBLE' : 'SHORTAGE'}
                        </span>
                      </td>
                      <td className="ht-sign-cell">_______________</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Barcode & Security Watermark */}
            <div className="hallticket-footer-bar">
              <div className="hallticket-barcode font-mono">
                ||| | ||||| || |||||||| | ||||| ||| ||||||| {selectedCandidate.hallTicketNo}
              </div>
              <div className="hallticket-seal">
                <span>SEAL OF CONTROLLER</span>
                <span>AUTHENTICATED</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
