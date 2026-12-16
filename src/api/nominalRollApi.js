// 3rd Party API Integration for University Exam Nominal Roll
// Fetches live candidate user datasets from DummyJSON REST API (or JSONPlaceholder fallback)
// and enriches them into official academic examination nominal rolls.
import { ENV } from '../config/env';

const PRIMARY_API = ENV.NOMINAL_ROLL_API_URL;
const BACKUP_API = ENV.NOMINAL_ROLL_BACKUP_API_URL;

const FALLBACK_CANDIDATES = [
  { id: 1, name: 'Sadhana Sharma', email: 'sadhana.sharma@chitkara.edu.in', phone: '+91 98765 43210' },
  { id: 2, name: 'Aarav Mehta', email: 'aarav.mehta@chitkara.edu.in', phone: '+91 98123 45678' },
  { id: 3, name: 'Diya Verma', email: 'diya.verma@chitkara.edu.in', phone: '+91 98234 56789' },
  { id: 4, name: 'Rohan Gupta', email: 'rohan.gupta@chitkara.edu.in', phone: '+91 98345 67890' },
  { id: 5, name: 'Ananya Sen', email: 'ananya.sen@chitkara.edu.in', phone: '+91 98456 78901' },
];

/**
 * Fetch and build the official university examination nominal roll
 * @returns {Promise<Array>} enriched nominal roll array
 */
export async function fetchNominalRoll() {
  try {
    const res = await fetch(PRIMARY_API);
    if (!res.ok) throw new Error(`Primary API Error: ${res.status}`);
    const data = await res.json();
    return formatUsers(data.users || []);
  } catch (err) {
    console.warn('Primary nominal roll API failed, trying backup API:', err.message);

    try {
      const backupRes = await fetch(BACKUP_API);
      if (!backupRes.ok) throw new Error(`Backup API Error: ${backupRes.status}`);
      const backupData = await backupRes.json();
      return formatUsers(backupData);
    } catch (backupErr) {
      console.warn('Both 3rd party APIs offline, using university cached nominal roll:', backupErr.message);
      return formatUsers(FALLBACK_CANDIDATES);
    }
  }
}

/**
 * Format raw API users into official exam registration nominal roll
 */
function formatUsers(usersList) {
  return usersList.map((user, idx) => {
    const fullName = user.firstName
      ? `${user.firstName} ${user.lastName}`
      : user.name || `Student Candidate ${idx + 1}`;

    const rollNumber = `251099${3301 + idx}`;
    const registrationNo = `CU/AIML/2024/${String(101 + idx).padStart(3, '0')}`;
    const attendancePercent = 74 + ((idx * 7) % 25);
    const isEligible = attendancePercent >= 75;

    const slotHour = 9 + Math.floor(idx / 4);
    const slotMin = (idx % 4) * 15;
    const timeSlotStr = `${String(slotHour).padStart(2, '0')}:${slotMin === 0 ? '00' : slotMin} ${slotHour < 12 ? 'AM' : 'PM'}`;

    return {
      id: user.id || idx + 1,
      rollNo: rollNumber,
      registrationNo,
      name: fullName,
      email: user.email || `${rollNumber}@chitkara.edu.in`,
      phone: user.phone || `+91 95011 ${20000 + idx}`,
      avatar: user.image || `https://api.dicebear.com/7.x/bottts/svg?seed=${fullName}`,
      gender: user.gender ? user.gender.toUpperCase() : (idx % 2 === 0 ? 'FEMALE' : 'MALE'),
      group: 'AIML-3-G9',
      batch: idx < 10 ? 'Batch A (01-10)' : 'Batch B (11-20)',
      seatNo: `MB-502 / Desk-${String(idx + 1).padStart(2, '0')}`,
      labVenue: 'Turing Lab-3 (Block MB, 5th Floor)',
      attendance: attendancePercent,
      eligibility: isEligible ? 'Eligible' : 'Detained (Attendance Shortage)',
      hallTicketNo: `HT-2026-AUT-${8820 + idx}`,
      vivaTimeSlot: timeSlotStr,
      vivaEvaluationStatus: idx % 3 === 0 ? 'Cleared (Grade A)' : idx % 3 === 1 ? 'Under Evaluation' : 'Pending Interview',
      admitCardGenerated: true,
      registeredCourses: [
        { code: 'CS-201', name: 'OOPS with C++', status: 'Approved' },
        { code: 'CS-205', name: 'Database Management Systems', status: 'Approved' },
        { code: 'CS-209', name: 'Front End Engineering (React)', status: 'Approved' },
        { code: 'MATH-203', name: 'Probability & Statistics for AI', status: 'Approved' },
      ],
    };
  });
}
