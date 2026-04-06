
export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED'
}

export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveRequestStatus;
}

export interface UserPreferences {
  notifications: boolean;
  darkMode: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  avatar?: string;
  preferences?: UserPreferences;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  avatar: string;
  joinDate: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  note?: string;
}

export interface AttendanceAnalytics {
  date: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
}

export type ViewType = 'dashboard' | 'attendance' | 'students' | 'analytics' | 'settings' | 'leaves';
