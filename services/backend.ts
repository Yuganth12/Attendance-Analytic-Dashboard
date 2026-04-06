
import { AttendanceRecord, Student, User, AttendanceStatus } from '../types';
import { STUDENTS as MOCK_STUDENTS, generateAttendanceRecords } from './mockData';

const DB_KEYS = {
  ATTENDANCE: 'attendiq_records_v2',
  STUDENTS: 'attendiq_students_v2',
  USER: 'attendiq_session',
  USERS: 'attendiq_users_v2',
  LEAVES: 'attendiq_leaves_v2'
};

class BackendService {
  private async delay(ms: number = 400) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getPersistentUsers(): User[] {
    const data = localStorage.getItem(DB_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  }

  // --- Auth API ---
  async login(email: string): Promise<User> {
    await this.delay(600);
    
    // Check for existing persistent user record first (to keep profile changes across logout)
    const persistentUsers = this.getPersistentUsers();
    const existingPersistent = persistentUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existingPersistent) {
      localStorage.setItem(DB_KEYS.USER, JSON.stringify(existingPersistent));
      return existingPersistent;
    }

    // Default admin user if no persistent record exists
    const user: User = {
      id: 'admin-01',
      name: 'System Administrator',
      email: email,
      role: 'ADMIN',
      avatar: `https://ui-avatars.com/api/?name=Admin&background=4f46e5&color=fff`,
      preferences: {
        notifications: true,
        darkMode: false
      }
    };

    // Save to both persistent storage and active session
    persistentUsers.push(user);
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(persistentUsers));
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
      preferences: updates.preferences 
        ? { ...currentUser.preferences, ...updates.preferences }
        : currentUser.preferences
    };

    // Save to session
    localStorage.setItem(DB_KEYS.USER, JSON.stringify(updatedUser));

    // Also update in persistent storage to survive logouts
    const persistentUsers = this.getPersistentUsers();
    const index = persistentUsers.findIndex(u => u.email.toLowerCase() === currentUser.email.toLowerCase());
    if (index !== -1) {
      persistentUsers[index] = updatedUser;
    } else {
      persistentUsers.push(updatedUser);
    }
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify(persistentUsers));

    return updatedUser;
  }

  // --- Attendance API ---
  async getAttendance(): Promise<AttendanceRecord[]> {
    await this.delay();
    const data = localStorage.getItem(DB_KEYS.ATTENDANCE);
    if (!data) {
      localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify([]));
      return [];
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
      localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify([]));
      return [];
    }
    return JSON.parse(data);
  }

  async createStudent(student: Omit<Student, 'joinDate'>): Promise<Student> {
    await this.delay();
    const students = await this.getStudents();
    
    // Check if ID already exists
    if (students.some(s => s.id === student.id)) {
      throw new Error('Student ID already exists');
    }

    const newStudent: Student = {
      ...student,
      joinDate: new Date().toISOString().split('T')[0],
      avatar: student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=e0e7ff&color=4f46e5`
    };
    const updated = [...students, newStudent];
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(updated));
    return newStudent;
  }

  async updateStudent(oldId: string, updates: Partial<Student>): Promise<Student> {
    await this.delay();
    const students = await this.getStudents();
    const existingIndex = students.findIndex(s => s.id === oldId);
    if (existingIndex === -1) throw new Error('Student not found');
    
    // Check if new ID already exists and belongs to someone else
    if (updates.id && updates.id !== oldId && students.some(s => s.id === updates.id)) {
      throw new Error('New Student ID already exists');
    }

    const updatedStudent = { ...students[existingIndex], ...updates };
    
    // If name changed but no avatar was explicitly provided, re-generate ui-avatar if they were using it
    if (updates.name && (!updates.avatar && updatedStudent.avatar.includes('ui-avatars.com'))) {
        updatedStudent.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(updates.name)}&background=e0e7ff&color=4f46e5`;
    }

    students[existingIndex] = updatedStudent;
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(students));

    // Cascade ID change to attendance and leaves
    if (updates.id && updates.id !== oldId) {
      const records = await this.getAttendance();
      let updatedRecords = false;
      records.forEach(r => {
        if (r.studentId === oldId) {
          r.studentId = updates.id!;
          updatedRecords = true;
        }
      });
      if (updatedRecords) localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(records));

      const leaves = await this.getLeaveRequests();
      let updatedLeaves = false;
      leaves.forEach(l => {
        if (l.studentId === oldId) {
          l.studentId = updates.id!;
          updatedLeaves = true;
        }
      });
      if (updatedLeaves) localStorage.setItem(DB_KEYS.LEAVES, JSON.stringify(leaves));
    }

    return updatedStudent;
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

  // --- Bulk Operation API ---
  async bulkUpdateAttendance(ids: string[], status: AttendanceStatus): Promise<void> {
    await this.delay(300);
    const records = await this.getAttendance();
    const updated = records.map(r => ids.includes(r.id) ? { ...r, status } : r);
    localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(updated));
  }

  // --- Leave Requests API ---
  async getLeaveRequests(): Promise<any[]> {
    await this.delay(200);
    const data = localStorage.getItem(DB_KEYS.LEAVES);
    if (!data) {
      localStorage.setItem(DB_KEYS.LEAVES, JSON.stringify([]));
      return [];
    }
    return JSON.parse(data);
  }

  async updateLeaveRequestStatus(id: string, status: 'APPROVED' | 'REJECTED'): Promise<void> {
    await this.delay();
    const leaves = await this.getLeaveRequests();
    const index = leaves.findIndex(l => l.id === id);
    if (index === -1) throw new Error('Leave request not found');

    const updatedLeave = { ...leaves[index], status };
    leaves[index] = updatedLeave;
    localStorage.setItem(DB_KEYS.LEAVES, JSON.stringify(leaves));

    // If approved, create excused attendance records
    if (status === 'APPROVED') {
      const records = await this.getAttendance();
      const stDate = new Date(updatedLeave.startDate);
      const enDate = new Date(updatedLeave.endDate);
      
      for (let d = new Date(stDate); d <= enDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        // Check if an existing record exists for this date, if so, update it. If not, create it.
        const existingIdx = records.findIndex(r => r.studentId === updatedLeave.studentId && r.date === dateStr);
        if (existingIdx !== -1) {
          records[existingIdx].status = AttendanceStatus.EXCUSED;
        } else {
          records.push({
            id: crypto.randomUUID(),
            studentId: updatedLeave.studentId,
            date: dateStr,
            status: AttendanceStatus.EXCUSED
          });
        }
      }
      localStorage.setItem(DB_KEYS.ATTENDANCE, JSON.stringify(records));
    }
  }

  async deleteLeaveRequest(id: string): Promise<void> {
    await this.delay(100);
    const leaves = await this.getLeaveRequests();
    const updated = leaves.filter(l => l.id !== id);
    localStorage.setItem(DB_KEYS.LEAVES, JSON.stringify(updated));
  }
}

export const api = new BackendService();
