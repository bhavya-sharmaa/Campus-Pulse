import React from 'react';
import { ENV } from '../../config/env';

function ScheduleMatrixView() {
  return (
    <div className="glass-card matrix-card-wrapper">
      <h3 className="matrix-card-title">
        📅 Academic Class Matrix ({ENV.CLASS_GROUP})
      </h3>
      <p className="matrix-card-subtitle">
        Standard weekly schedule matrix mapping days, periods, and classrooms.
      </p>

      <table className="matrix-table">
        <thead>
          <tr className="matrix-header-row">
            <th className="matrix-day-col">Day</th>
            <th>
              Period 1<br />
              <span className="matrix-time-sub">09:10 - 10:30</span>
            </th>
            <th>
              Period 2<br />
              <span className="matrix-time-sub">10:30 - 11:50</span>
            </th>
            <th>
              Period 3<br />
              <span className="matrix-time-sub">12:20 - 01:40</span>
            </th>
            <th>
              Period 4<br />
              <span className="matrix-time-sub">01:40 - 03:00</span>
            </th>
            <th className="matrix-break-hdr">
              Break<br />
              <span className="matrix-time-sub">03:00-3:30</span>
            </th>
            <th>
              Period 5<br />
              <span className="matrix-time-sub">03:30 - 04:50</span>
            </th>
            <th>
              Period 6<br />
              <span className="matrix-time-sub">04:50 - 06:10</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="matrix-day-header">Mon</td>
            <td colSpan={2} className="subject-cell oops-cell">
              <div className="subject-name">OOPS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
            <td colSpan={2} className="subject-cell dbms-cell">
              <div className="subject-name">DBMS</div>
              <div className="subject-teacher">Mr. Harsh • MB-502</div>
            </td>
            <td rowSpan={5} className="break-col-cell">
              <div className="break-vertical-text">LUNCH BREAK</div>
            </td>
            <td colSpan={2} className="subject-cell stats-cell">
              <div className="subject-name">STATS</div>
              <div className="subject-teacher">Mr. Harsh • MB-502</div>
            </td>
          </tr>

          <tr>
            <td className="matrix-day-header">Tue</td>
            <td className="subject-cell fee-cell">
              <div className="subject-name">FEE</div>
              <div className="subject-teacher">Ms. Yogendra • MB-502</div>
            </td>
            <td className="empty-cell">—</td>
            <td className="empty-cell">—</td>
            <td className="empty-cell">—</td>
            <td colSpan={2} className="subject-cell oops-cell">
              <div className="subject-name">OOPS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
          </tr>

          <tr>
            <td className="matrix-day-header">Wed</td>
            <td colSpan={2} className="subject-cell oops-cell">
              <div className="subject-name">OOPS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
            <td colSpan={2} className="subject-cell stats-cell">
              <div className="subject-name">STATS</div>
              <div className="subject-teacher">Mr. Parve • MB-502</div>
            </td>
            <td colSpan={2} className="subject-cell fee-cell">
              <div className="subject-name">FEE</div>
              <div className="subject-teacher">Mr. Rishabh • MB-502</div>
            </td>
          </tr>

          <tr>
            <td className="matrix-day-header">Thu</td>
            <td className="subject-cell fee-cell">
              <div className="subject-name">FEE</div>
              <div className="subject-teacher">Ms. Yogendra • MB-502</div>
            </td>
            <td className="empty-cell">—</td>
            <td className="empty-cell">—</td>
            <td className="empty-cell">—</td>
            <td colSpan={2} className="subject-cell oops-cell">
              <div className="subject-name">OOPS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
          </tr>

          <tr>
            <td className="matrix-day-header">Fri</td>
            <td colSpan={2} className="subject-cell dbms-cell">
              <div className="subject-name">DBMS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
            <td className="empty-cell">—</td>
            <td className="empty-cell">—</td>
            <td colSpan={2} className="subject-cell oops-cell">
              <div className="subject-name">OOPS</div>
              <div className="subject-teacher">Mr. Sumit • MB-502</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default React.memo(ScheduleMatrixView);
