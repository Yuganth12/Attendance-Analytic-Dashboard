
import React, { useState, useMemo, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AttendanceLog from './components/AttendanceLog';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import { ViewType, AttendanceRecord, User, AttendanceStatus, Student } from './types';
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
      <div className="relative bg-white w-full max-sm rounded-3xl shadow-2xl p-8 animate-in zoom-in duration-200 text-center">
        <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-500 mb-8 leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-2xl shadow-lg shadow-rose-100 hover:bg-rose-600 transition-all">Delete</button>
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

const AddStudentModal: React.FC<{ 
  onClose: () => void; 
  onConfirm: (data: { id: string; name: string; email: string; department: string }) => void;
}> = ({ onClose, onConfirm }) => {
  const [formData, setFormData] = useState({ id: '', name: '', email: '', department: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(formData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <form onSubmit={handleSubmit} className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Add New Student</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Student ID</label>
            <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. STU12345" value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
            <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
            <input required type="email" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="john@university.edu" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Department</label>
            <input 
              required 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
              placeholder="e.g. Computer Science" 
              value={formData.department} 
              onChange={e => setFormData({...formData, department: e.target.value})} 
            />
          </div>
        </div>
        <div className="p-6 bg-slate-50 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-500 hover:text-slate-700 transition-colors">Cancel</button>
          <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">Create Student</button>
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
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const filteredStudents = useMemo(() => 
    students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.id.includes(search)), [students, search]);

  const toggleScanner = async () => {
    if (!isScannerOpen) {
      setIsScannerOpen(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (e) {
        setIsScannerOpen(false);
      }
    } else {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      setIsScannerOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Mark Attendance</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex gap-2">
            <button onClick={() => setIsScannerOpen(false)} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${!isScannerOpen ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>Manual Selection</button>
            <button onClick={toggleScanner} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${isScannerOpen ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>Scanner View</button>
          </div>
          {!isScannerOpen ? (
            <div className="space-y-4">
              <div className="relative">
                <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input type="text" placeholder="Search student..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {filteredStudents.map(student => (
                  <button key={student.id} onClick={() => onConfirm(student.id, selectedStatus)} className="w-full flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-left group">
                    <div className="flex items-center space-x-3">
                      <img src={student.avatar} className="w-8 h-8 rounded-full" alt="" />
                      <div><p className="text-sm font-bold text-slate-800">{student.name}</p><p className="text-xs text-slate-500">ID: {student.id}</p></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="aspect-video bg-black rounded-2xl overflow-hidden border-4 border-indigo-100"><video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" /></div>
          )}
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
    <div className="min-h-screen bg-grey-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-10 shadow-2xl animate-in zoom-in duration-300">
        <div className="text-center mb-10"><div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-3xl mx-auto mb-6 shadow-xl shadow-indigo-200">A</div><h1 className="text-3xl font-bold text-slate-900">Attendance Dashboard</h1><p className="text-slate-500 mt-2">Sign in to your dashboard</p></div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div><label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label><input type="email" required placeholder="admin" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="block text-sm font-semibold text-slate-700 mb-2">Password</label><input type="password" required placeholder="••••••••" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" /></div>
          <button disabled={loading} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center justify-center">{loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Sign In'}</button>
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
  const [isLoading, setIsLoading] = useState(false);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Delete Modal State
  const [deleteConfig, setDeleteConfig] = useState<{ id: string; type: 'student' | 'record' } | null>(null);

  const analyticsData = useMemo(() => getAnalyticsData(logs), [logs]);

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    setIsLoading(true);
    const [attData, stdData] = await Promise.all([api.getAttendance(), api.getStudents()]);
    setLogs(attData);
    setStudents(stdData);
    setIsLoading(false);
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
    setIsLoading(true);
    const newRecord = await api.createAttendance({
      studentId,
      date: new Date().toISOString().split('T')[0],
      status,
      checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    setLogs(prev => [newRecord, ...prev]);
    setShowMarkModal(false);
    setIsLoading(false);
    setToast({ message: 'Attendance marked', type: 'success' });
  };

  const handleAddStudent = async (data: { id: string; name: string; email: string; department: string }) => {
    setIsLoading(true);
    try {
      const newStudent = await api.createStudent(data);
      setStudents(prev => [...prev, newStudent]);
      setShowAddStudentModal(false);
      setToast({ message: 'Student added manually', type: 'success' });
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to add student', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <LoginView onLogin={handleLogin} />;

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard analytics={analyticsData} recentLogs={logs} students={students} onDelete={(id) => setDeleteConfig({id, type: 'record'})} />;
      case 'attendance':
        return <AttendanceLog logs={logs} students={students} onUpdate={handleUpdateRecord} onDelete={(id) => setDeleteConfig({id, type: 'record'})} />;
      case 'analytics':
        return <Analytics logs={logs} />;
      case 'students':
        return (
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm min-h-[500px]">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black text-slate-800">Student Roster</h2>
              <div className="text-sm text-slate-400 font-medium">{students.length} Total Students</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {students.map(student => (
                <div key={student.id} className="relative group p-5 border border-slate-100 rounded-3xl hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50 transition-all">
                  <button onClick={() => setDeleteConfig({id: student.id, type: 'student'})} className="absolute top-4 right-4 p-2.5 bg-rose-50 text-rose-500 rounded-xl transition-all hover:bg-rose-100 shadow-sm z-10" title="Delete Student">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                  <div className="flex items-center space-x-5">
                    <div className="relative">
                      <img src={student.avatar} className="w-20 h-20 rounded-2xl shadow-inner object-cover" alt={student.name} />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-black text-slate-900 text-lg leading-tight truncate">{student.name}</h3>
                      <p className="text-sm text-slate-400 mt-1 truncate">{student.email}</p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">ID: {student.id}</p>
                      <div className="mt-3"><span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-wider border border-indigo-100">{student.department}</span></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {students.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg></div>
                <p className="font-bold">No students in roster</p>
                <p className="text-sm">Click "Add Student" to begin manual entry.</p>
              </div>
            )}
          </div>
        );
      case 'settings':
        return <Settings user={user} onUpdateUser={handleUpdateUser} />;
      default: return <Dashboard analytics={analyticsData} recentLogs={logs} students={students} onDelete={(id) => setDeleteConfig({id, type: 'record'})} />;
    }
  };

  const renderHeaderActions = () => {
    // Hide action buttons from Dashboard, Analytics, and Settings
    if (['analytics', 'settings', 'dashboard'].includes(currentView)) {
      return null;
    }

    if (currentView === 'students') {
      return (
        <button onClick={() => setShowAddStudentModal(true)} className="flex items-center space-x-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all font-bold group">
          <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          <span className="text-base">Add Student</span>
        </button>
      );
    }

    return (
      <button onClick={() => setShowMarkModal(true)} className="flex items-center space-x-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all font-bold group">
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
            <h1 className={`text-3xl font-black capitalize tracking-tight ${user?.preferences?.darkMode ? 'text-white' : 'text-slate-900'}`}>
              {currentView}
            </h1>
            <p className="text-slate-500 mt-1">Manage your institution's attendance data and insights.</p>
          </div>
          <div className="flex items-center space-x-3">
            {renderHeaderActions()}
          </div>
        </header>

        {showMarkModal && <MarkAttendanceModal onClose={() => setShowMarkModal(false)} students={students} onConfirm={handleConfirmAttendance} />}
        {showAddStudentModal && <AddStudentModal onClose={() => setShowAddStudentModal(false)} onConfirm={handleAddStudent} />}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        
        <DeleteConfirmationModal 
          isOpen={!!deleteConfig} 
          onClose={() => setDeleteConfig(null)} 
          onConfirm={() => deleteConfig?.type === 'student' ? handleDeleteStudent(deleteConfig.id) : handleDeleteRecord(deleteConfig.id)}
          title={deleteConfig?.type === 'student' ? 'Delete Student?' : 'Delete Record?'}
          message={deleteConfig?.type === 'student' ? 'This will permanently remove the student and all associated attendance logs.' : 'Are you sure you want to remove this attendance entry?'}
        />

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
