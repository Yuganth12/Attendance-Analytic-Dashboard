
import React, { useState, useMemo, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AttendanceLog from './components/AttendanceLog';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import LeaveRequests from './components/LeaveRequests';
import { ViewType, AttendanceRecord, User, AttendanceStatus, Student, LeaveRequest } from './types';
import { getAnalyticsData } from './services/mockData';
import { api } from './services/backend';

// Custom Delete Confirmation Modal
const DeleteConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}> = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-slate-900 w-full max-sm rounded-3xl shadow-2xl p-8 animate-in zoom-in duration-200 text-center border border-transparent dark:border-slate-800">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">{title}</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed text-sm px-4">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-2xl shadow-lg shadow-rose-100 dark:shadow-none hover:bg-rose-600 transition-all">Delete</button>
        </div>
      </div>
    </div>
  );
};

// Toast Component
const Toast: React.FC<{ message: string; type: 'success' | 'error' | 'info'; onClose: () => void }> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgClass = type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-rose-500' : 'bg-indigo-500';

  return (
    <div className={`fixed bottom-8 right-8 ${bgClass} text-white px-6 py-3 rounded-2xl shadow-2xl z-[200] flex items-center space-x-3 animate-in slide-in-from-right-10 duration-300`}>
      <span className="font-semibold">{message}</span>
      <button onClick={onClose} className="hover:opacity-70 transition-opacity">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>
  );
};

const StudentModal: React.FC<{
  onClose: () => void;
  onConfirm: (data: { id: string; name: string; email: string; department: string, avatar: string }, originalId?: string) => void;
  initialData?: Student | null;
}> = ({ onClose, onConfirm, initialData }) => {
  const [formData, setFormData] = useState({ 
    id: initialData?.id || '', 
    name: initialData?.name || '', 
    email: initialData?.email || '', 
    department: initialData?.department || '', 
    avatar: initialData?.avatar || '' 
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 150;
          let width = img.width;
          let height = img.height;

          if (width > height && width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with 0.7 quality
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setFormData(prev => ({ ...prev, avatar: dataUrl }));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(formData, initialData?.id);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <form onSubmit={handleSubmit} className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-transparent dark:border-slate-800">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">{initialData ? 'Edit Student' : 'Add New Student'}</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex justify-center mb-2">
            <div className="relative group">
              <img 
                src={formData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'New Student')}&background=e0e7ff&color=4f46e5`} 
                className="w-24 h-24 rounded-3xl object-cover shadow-xl shadow-indigo-100 dark:shadow-none border-4 border-white dark:border-slate-800" 
                alt="Preview" 
              />
              <button
                type="button"
                onClick={() => document.getElementById('student-avatar-upload')?.click()}
                className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 transition-transform cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
              <input
                id="student-avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Student ID</label>
            <input required type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" placeholder="e.g. STU12345" value={formData.id} onChange={e => setFormData({ ...formData, id: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Full Name</label>
            <input required type="text" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
            <input required type="email" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" placeholder="john@university.edu" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Department</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              placeholder="e.g. Computer Science"
              value={formData.department}
              onChange={e => setFormData({ ...formData, department: e.target.value })}
            />
          </div>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">Cancel</button>
          <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all">{initialData ? 'Save Changes' : 'Create Student'}</button>
        </div>
      </form>
    </div>
  );
};

const MarkAttendanceModal: React.FC<{
  onClose: () => void;
  onConfirm: (studentId: string, status: AttendanceStatus) => void;
  students: Student[];
}> = ({ onClose, onConfirm, students }) => {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus>(AttendanceStatus.PRESENT);

  const filteredStudents = useMemo(() =>
    students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.id.includes(search)), [students, search]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 border border-transparent dark:border-slate-800">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Mark Attendance</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="relative">
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input type="text" placeholder="Search student..." className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white dark:placeholder-slate-500" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {filteredStudents.map(student => (
              <button key={student.id} onClick={() => onConfirm(student.id, selectedStatus)} className="w-full flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 transition-all text-left group">
                <div className="flex items-center space-x-3">
                  <img src={student.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{student.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">ID: {student.id}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginView: React.FC<{ onLogin: (email: string) => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onLogin(email);
    setLoading(false);
  };
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="max-w-[420px] w-full bg-white dark:bg-slate-900 rounded-[32px] p-8 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800/50 animate-in zoom-in duration-300">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-6 shadow-xl shadow-indigo-200 dark:shadow-none">
            A
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">AttendIQ</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Sign in to your dashboard</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 text-left ml-1">Email Address</label>
            <input type="text" required placeholder="admin" className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 text-left ml-1">Password</label>
            <input type="password" required placeholder="••••••••" className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all dark:text-white font-medium tracking-widest placeholder-slate-400 dark:placeholder-slate-500" />
          </div>
          <div className="pt-2">
            <button disabled={loading} className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 dark:shadow-none transition-all flex items-center justify-center text-lg active:scale-[0.98]">
              {loading ? <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(api.getCurrentUser());
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Delete Modal State
  const [deleteConfig, setDeleteConfig] = useState<{ id: string; type: 'student' | 'record' | 'leave' } | null>(null);

  const analyticsData = useMemo(() => getAnalyticsData(logs), [logs]);

  // Handle dark mode toggle on root element
  useEffect(() => {
    if (user?.preferences?.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user?.preferences?.darkMode]);

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    setIsLoading(true);
    const [attData, stdData, leavesData] = await Promise.all([
      api.getAttendance(),
      api.getStudents(),
      api.getLeaveRequests()
    ]);
    setLogs(attData);
    setStudents(stdData);
    setLeaveRequests(leavesData);
    setIsLoading(false);
  };

  const handleBulkUpdateAttendance = async (ids: string[], status: AttendanceStatus) => {
    setIsLoading(true);
    try {
      await api.bulkUpdateAttendance(ids, status);
      const updatedLogs = await api.getAttendance();
      setLogs(updatedLogs);
      setToast({ message: `Updated ${ids.length} records successfully`, type: 'success' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateLeaveStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    setIsLoading(true);
    try {
      await api.updateLeaveRequestStatus(id, status);
      const [updatedLeaves, updatedLogs] = await Promise.all([api.getLeaveRequests(), api.getAttendance()]);
      setLeaveRequests(updatedLeaves);
      setLogs(updatedLogs);
      setToast({ message: `Leave request ${status.toLowerCase()}`, type: 'success' });
    } catch (err: any) {
      setToast({ message: 'Failed to update leave status', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (email: string) => {
    const loggedInUser = await api.login(email);
    setUser(loggedInUser);
    setToast({ message: 'Welcome back!', type: 'success' });
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setCurrentView('dashboard');
  };

  const handleUpdateRecord = async (id: string, status: AttendanceStatus) => {
    const updated = await api.updateAttendance(id, { status });
    setLogs(prev => prev.map(r => r.id === id ? updated : r));
    setToast({ message: 'Record updated', type: 'info' });
  };

  const handleUpdateUser = async (updates: Partial<User>) => {
    try {
      const updatedUser = await api.updateUserProfile(updates);
      setUser(updatedUser);
      setToast({ message: 'Profile updated successfully', type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to update profile', type: 'error' });
    }
  };

  const handleDeleteRecord = async (id: string) => {
    setIsLoading(true);
    try {
      await api.deleteAttendance(id);
      setLogs(prev => prev.filter(r => r.id !== id));
      setToast({ message: 'Record deleted', type: 'error' });
    } finally {
      setIsLoading(false);
      setDeleteConfig(null);
    }
  };

  const handleDeleteLeaveRequest = async (id: string) => {
    setIsLoading(true);
    try {
      await api.deleteLeaveRequest(id);
      setLeaveRequests(prev => prev.filter(r => r.id !== id));
      setToast({ message: 'Leave request deleted', type: 'error' });
    } finally {
      setIsLoading(false);
      setDeleteConfig(null);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    setIsLoading(true);
    try {
      await api.deleteStudent(id);
      setStudents(prev => prev.filter(s => s.id !== id));
      setLogs(prev => prev.filter(l => l.studentId !== id));
      setToast({ message: 'Student removed', type: 'error' });
    } finally {
      setIsLoading(false);
      setDeleteConfig(null);
    }
  };

  const handleConfirmAttendance = async (studentId: string, status: AttendanceStatus) => {
    const today = new Date().toISOString().split('T')[0];
    const existingRecord = logs.find(r => r.studentId === studentId && r.date === today);

    if (existingRecord) {
      setToast({ message: 'Attendance already marked for this student today', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      const newRecord = await api.createAttendance({
        studentId,
        date: today,
        status,
        checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setLogs(prev => [newRecord, ...prev]);
      setShowMarkModal(false);
      setToast({ message: 'Attendance marked', type: 'success' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOrEditStudent = async (data: { id: string; name: string; email: string; department: string, avatar: string }, originalId?: string) => {
    setIsLoading(true);
    try {
      if (originalId) {
        const updatedStudent = await api.updateStudent(originalId, data);
        setStudents(prev => prev.map(s => s.id === originalId ? updatedStudent : s));
        setToast({ message: 'Student updated successfully', type: 'success' });
        
        // Also refresh logs and leave requests to reflect the new info (like profile id changes)
        const newLogs = await api.getAttendance();
        setLogs(newLogs);
        const newLeaves = await api.getLeaveRequests();
        setLeaveRequests(newLeaves);
      } else {
        const newStudent = await api.createStudent(data);
        setStudents(prev => [...prev, newStudent]);
        setToast({ message: 'Student created successfully', type: 'success' });
      }
      setShowAddStudentModal(false);
      setEditingStudent(null);
    } catch (err: any) {
      setToast({ message: err.message || 'Error saving student', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <LoginView onLogin={handleLogin} />;

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
          analytics={analyticsData} 
          recentLogs={logs} 
          students={students} 
          onDelete={(id) => setDeleteConfig({ id, type: 'record' })} 
          onViewAll={() => setCurrentView('attendance')}
        />;
      case 'attendance':
        return <AttendanceLog logs={logs} students={students} onUpdate={handleUpdateRecord} onDelete={(id) => setDeleteConfig({ id, type: 'record' })} onBulkUpdate={handleBulkUpdateAttendance} />;
      case 'analytics':
        return <Analytics logs={logs} />;
      case 'leaves':
        return <LeaveRequests requests={leaveRequests} students={students} onUpdateStatus={handleUpdateLeaveStatus} onDeleteRequest={(id) => setDeleteConfig({ id, type: 'leave' })} />;
      case 'students':
        return (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm min-h-[500px] transition-colors">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white">Students Dashboard</h2>
              <div className="text-sm text-slate-400 dark:text-slate-500 font-medium">{students.length} Total Students</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {students.map(student => (
                <div key={student.id} className="relative group p-5 border border-slate-100 dark:border-slate-800 rounded-3xl hover:border-indigo-200 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-50 dark:hover:shadow-none transition-all">
                  <div className="absolute top-4 right-4 flex space-x-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingStudent(student); setShowAddStudentModal(true); }} className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 rounded-xl transition-all hover:bg-indigo-100 dark:hover:bg-indigo-500/20 shadow-sm" title="Edit Student">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button onClick={() => setDeleteConfig({ id: student.id, type: 'student' })} className="p-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-xl transition-all hover:bg-rose-100 dark:hover:bg-rose-500/20 shadow-sm" title="Delete Student">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                  <div className="flex items-center space-x-5">
                    <div className="relative">
                      <img src={student.avatar} className="w-20 h-20 rounded-2xl shadow-inner object-cover border border-slate-100 dark:border-slate-700" alt={student.name} />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-black text-slate-900 dark:text-white text-lg leading-tight truncate">{student.name}</h3>
                      <p className="text-sm text-slate-400 dark:text-slate-500 mt-1 truncate">{student.email}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-medium">ID: {student.id}</p>
                      <div className="mt-3"><span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-indigo-100 dark:border-indigo-500/20">{student.department}</span></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {students.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300 dark:text-slate-700">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg></div>
                <p className="font-bold">No students in Dashboard</p>
                <p className="text-sm">Click "Add Student" to begin manual entry.</p>
              </div>
            )}
          </div>
        );
      case 'settings':
        return <Settings user={user} onUpdateUser={handleUpdateUser} />;
      default: 
        return <Dashboard 
          analytics={analyticsData} 
          recentLogs={logs} 
          students={students} 
          onDelete={(id) => setDeleteConfig({ id, type: 'record' })} 
          onViewAll={() => setCurrentView('attendance')}
        />;
    }
  };

  const renderHeaderActions = () => {
    // Hide action buttons from Dashboard, Analytics, Settings, and Leaves
    if (['analytics', 'settings', 'dashboard', 'leaves'].includes(currentView)) {
      return null;
    }

    if (currentView === 'students') {
      return (
        <button onClick={() => setShowAddStudentModal(true)} className="flex items-center space-x-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all font-bold group">
          <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          <span className="text-base">Add Student</span>
        </button>
      );
    }

    return (
      <button onClick={() => setShowMarkModal(true)} className="flex items-center space-x-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition-all font-bold group">
        <svg className="w-5 h-5 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
        <span className="text-base">Mark Attendance</span>
      </button>
    );
  };

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${user?.preferences?.darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar currentView={currentView} setView={setCurrentView} user={user} onLogout={handleLogout} />
      <main className="flex-1 ml-64 p-8 transition-all duration-300">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className={`text-3xl font-black capitalize tracking-tight text-slate-900 dark:text-white transition-colors`}>
              {currentView}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Manage your institution's attendance data and insights.</p>
          </div>
          <div className="flex items-center space-x-3">
            {renderHeaderActions()}
          </div>
        </header>

        {showMarkModal && <MarkAttendanceModal onClose={() => setShowMarkModal(false)} students={students} onConfirm={handleConfirmAttendance} />}
        {showAddStudentModal && <StudentModal onClose={() => { setShowAddStudentModal(false); setEditingStudent(null); }} onConfirm={handleAddOrEditStudent} initialData={editingStudent} />}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

        <DeleteConfirmationModal
          isOpen={!!deleteConfig}
          onClose={() => setDeleteConfig(null)}
          onConfirm={() => {
            if (deleteConfig?.type === 'student') handleDeleteStudent(deleteConfig.id);
            else if (deleteConfig?.type === 'record') handleDeleteRecord(deleteConfig.id);
            else if (deleteConfig?.type === 'leave') handleDeleteLeaveRequest(deleteConfig.id);
          }}
          title={deleteConfig?.type === 'student' ? 'Delete Student?' : deleteConfig?.type === 'leave' ? 'Delete Request?' : 'Delete Record?'}
          message={deleteConfig?.type === 'student' ? 'This will permanently remove the student and all associated attendance logs.' : deleteConfig?.type === 'leave' ? 'Are you sure you want to permanently remove this leave request history?' : 'Are you sure you want to remove this attendance entry?'}
        />

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
