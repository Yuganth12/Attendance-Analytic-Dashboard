
import { AttendanceRecord, Student, User, AttendanceStatus } from '../types';
import { STUDENTS as MOCK_STUDENTS, generateAttendanceRecords } from './mockData';

const DB_KEYS = {
  ATTENDANCE: 'attendiq_records',
  STUDENTS: 'attendiq_students',
  USER: 'attendiq_session'
};

class BackendService {
  private async delay(ms: number = 400) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // --- Auth API ---
  async login(email: string): Promise<User> {
    await this.delay(600);
    const existingUser = this.getCurrentUser();
    
    // If user already exists in storage with same email, use that to preserve settings
    if (existingUser && existingUser.email === email) {
      return existingUser;
    }

    const user: User = {
      id: 'admin-01',
      name: 'System Administrator',
      email: email,
      role: 'ADMIN',
      avatar: 'https://picsum.photos/seed/admin/100',
      preferences: {
        notifications: true,
        darkMode: false
      }
    };
    localStorage.setItem(DB_KEYS.USER, JSON.stringify(user));
    return user;
  }

  async logout() {
    localStorage.removeItem(DB_KEYS.USER);
  }

  getCurrentUser(): User | null {
    const data = localStorage.getItem(DB_KEYS.USER);
    return data ? JSON.parse(data) : null;
  }

  async updateUserProfile(updates: Partial<User>): Promise<User> {
    await this.delay(500);
    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('Not authenticated');

    const updatedUser = {
      ...currentUser,
      ...updates,
      // Merge preferences specifically if provided
      preferences: updates.preferences 
        ? { ...currentUser.preferences, ...updates.preferences }
        : currentUser.preferences
    };

    localStorage.setItem(DB_KEYS.USER, JSON.stringify(updatedUser));
    return updatedUser;
  }

  // --- Attendance API ---
  async getAttendance(): Promise<AttendanceRecord[]> {
    await this.delay();
    const data = localStorage.getItem(DB_KEYS.ATTENDANCE);
    if (!data) {
      const initial = generateAttendanceRecords(30);
      localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(data);
  }

  async createAttendance(record: Omit<AttendanceRecord, 'id'>): Promise<AttendanceRecord> {
    await this.delay();
    const records = await this.getAttendance();
    const newRecord = { ...record, id: crypto.randomUUID() };
    const updated = [newRecord, ...records];
    localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(updated));
    return newRecord;
  }

  async updateAttendance(id: string, updates: Partial<AttendanceRecord>): Promise<AttendanceRecord> {
    await this.delay();
    const records = await this.getAttendance();
    const index = records.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Record not found');
    
    const updatedRecord = { ...records[index], ...updates };
    records[index] = updatedRecord;
    localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(records));
    return updatedRecord;
  }

  async deleteAttendance(id: string): Promise<void> {
    await this.delay();
    const records = await this.getAttendance();
    const updated = records.filter(r => r.id !== id);
    localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(updated));
  }

  // --- Students API ---
  async getStudents(): Promise<Student[]> {
    await this.delay(200);
    const data = localStorage.getItem(DB_KEYS.STUDENTS);
    if (!data) {
      localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(MOCK_STUDENTS));
      return MOCK_STUDENTS;
    }
    return JSON.parse(data);
  }

  async createStudent(student: Omit<Student, 'joinDate' | 'avatar'>): Promise<Student> {
    await this.delay();
    const students = await this.getStudents();
    
    // Check if ID already exists
    if (students.some(s => s.id === student.id)) {
      throw new Error('Student ID already exists');
    }

    const newStudent: Student = {
      ...student,
      joinDate: new Date().toISOString().split('T')[0],
      avatar: `https://picsum.photos/seed/${student.name.split(' ')[0]}/100`
    };
    const updated = [...students, newStudent];
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(updated));
    return newStudent;
  }

  async deleteStudent(id: string): Promise<void> {
    await this.delay();
    const students = await this.getStudents();
    const updated = students.filter(s => s.id !== id);
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(updated));
    
    // Also clean up their attendance records
    const attendance = await this.getAttendance();
    const filteredAttendance = attendance.filter(a => a.studentId !== id);
    localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(filteredAttendance));
  }
}

export const api = new BackendService();
