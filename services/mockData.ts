
import { Student, AttendanceRecord, AttendanceStatus, AttendanceAnalytics } from '../types';

export const STUDENTS: Student[] = [
  { id: '1', name: 'Alex Rivera', email: 'alex@example.com', department: 'CS', avatar: 'https://picsum.photos/seed/alex/100', joinDate: '2023-09-01' },
  { id: '2', name: 'Jordan Smith', email: 'jordan@example.com', department: 'CS', avatar: 'https://picsum.photos/seed/jordan/100', joinDate: '2023-09-01' },
  { id: '3', name: 'Casey Johnson', email: 'casey@example.com', department: 'Engineering', avatar: 'https://picsum.photos/seed/casey/100', joinDate: '2023-10-15' },
  { id: '4', name: 'Sam Taylor', email: 'sam@example.com', department: 'Arts', avatar: 'https://picsum.photos/seed/sam/100', joinDate: '2023-11-20' },
  { id: '5', name: 'Riley Brown', email: 'riley@example.com', department: 'Engineering', avatar: 'https://picsum.photos/seed/riley/100', joinDate: '2023-12-05' },
  { id: '6', name: 'Morgan Lee', email: 'morgan@example.com', department: 'CS', avatar: 'https://picsum.photos/seed/morgan/100', joinDate: '2024-01-10' },
];

export const generateAttendanceRecords = (days: number): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const now = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(now.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    STUDENTS.forEach(student => {
      const rand = Math.random();
      let status = AttendanceStatus.PRESENT;
      if (rand < 0.1) status = AttendanceStatus.ABSENT;
      else if (rand < 0.2) status = AttendanceStatus.LATE;
      else if (rand < 0.25) status = AttendanceStatus.EXCUSED;

      records.push({
        id: `${student.id}-${dateStr}`,
        studentId: student.id,
        date: dateStr,
        status,
        checkInTime: status === AttendanceStatus.PRESENT ? '09:00 AM' : undefined,
      });
    });
  }
  return records;
};

export const MOCK_ATTENDANCE = generateAttendanceRecords(30);

export const getAnalyticsData = (records: AttendanceRecord[]): AttendanceAnalytics[] => {
  const map = new Map<string, AttendanceAnalytics>();
  
  records.forEach(r => {
    const existing = map.get(r.date) || { date: r.date, presentCount: 0, absentCount: 0, lateCount: 0 };
    if (r.status === AttendanceStatus.PRESENT) existing.presentCount++;
    if (r.status === AttendanceStatus.ABSENT) existing.absentCount++;
    if (r.status === AttendanceStatus.LATE) existing.lateCount++;
    map.set(r.date, existing);
  });

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
};
