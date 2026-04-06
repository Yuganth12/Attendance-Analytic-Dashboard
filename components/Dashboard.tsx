
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { AttendanceAnalytics, AttendanceRecord, AttendanceStatus, Student } from '../types';

interface DashboardProps {
  analytics: AttendanceAnalytics[];
  recentLogs: AttendanceRecord[];
  students: Student[];
  onDelete: (id: string) => void;
  onViewAll?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ analytics, recentLogs, students, onDelete, onViewAll }) => {
  const totalLogs = recentLogs.length;
  const presentLogs = recentLogs.filter(l => l.status === AttendanceStatus.PRESENT).length;
  const avgAttendance = totalLogs > 0 ? ((presentLogs / totalLogs) * 100).toFixed(1) + '%' : '0%';

  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = recentLogs.filter(l => l.date === todayStr);
  const presentToday = todayLogs.filter(l => l.status === AttendanceStatus.PRESENT).length;
  const absentToday = todayLogs.filter(l => l.status === AttendanceStatus.ABSENT).length;
  const lateToday = todayLogs.filter(l => l.status === AttendanceStatus.LATE).length;

  const stats = [
    { label: 'Avg Attendance', value: avgAttendance, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Total Students', value: students.length.toString(), color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
    { label: 'Present Today', value: presentToday.toString(), color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Absent Today', value: absentToday.toString(), color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { label: 'Late Today', value: lateToday.toString(), color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  ];

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT: return 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400';
      case AttendanceStatus.ABSENT: return 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400';
      case AttendanceStatus.LATE: return 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400';
      case AttendanceStatus.EXCUSED: return 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400';
    }
  };

  const getStudentInfo = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student || { name: 'Unknown Student', department: 'N/A', avatar: '' };
  };

  const atRiskStudents = students.map(student => {
    const studentLogs = recentLogs.filter(l => l.studentId === student.id);
    const total = studentLogs.length;
    const present = studentLogs.filter(l => l.status === AttendanceStatus.PRESENT || l.status === AttendanceStatus.EXCUSED).length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100;
    return { ...student, percentage };
  }).filter(s => s.percentage < 75).sort((a,b) => a.percentage - b.percentage);

  const [alertSent, setAlertSent] = useState<string | null>(null);

  const handleSendAlert = (studentId: string) => {
    setAlertSent(studentId);
    setTimeout(() => {
      alert('Alert successfully sent to parents via SMS!');
      setAlertSent(null);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:scale-[1.02] hover:shadow-lg dark:hover:shadow-none">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{stat.label}</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <h3 className="text-2xl font-black text-slate-800 dark:text-white">{stat.value}</h3>
              {('trend' in stat && stat.trend) ? (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${stat.bg} ${stat.color}`}>
                  {stat.trend}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
          <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Attendance Trends (Last 14 Days)</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.slice(-14)}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={document.documentElement.classList.contains('dark') ? '#1e293b' : '#f1f5f9'} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: '#fff' }}
                  itemStyle={{ color: '#6366f1' }}
                />
                <Area type="monotone" dataKey="presentCount" stroke="#4f46e5" fillOpacity={1} fill="url(#colorPresent)" strokeWidth={2} name="Present" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
          <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Quick Overview</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={document.documentElement.classList.contains('dark') ? '#1e293b' : '#f1f5f9'} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: document.documentElement.classList.contains('dark') ? '#1e293b' : '#f8fafc'}} contentStyle={{ backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#fff', border: 'none', borderRadius: '12px' }} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="presentCount" fill="#10b981" name="P" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absentCount" fill="#ef4444" name="A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white">Recent Activity</h4>
            <button 
              onClick={onViewAll}
              className="text-indigo-600 dark:text-indigo-400 text-sm font-bold hover:underline"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-4 font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest">Student Name</th>
                  <th className="pb-4 font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest">Department</th>
                  <th className="pb-4 font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest">Date</th>
                  <th className="pb-4 font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest">Status</th>
                  <th className="pb-4 font-bold text-slate-400 dark:text-slate-500 text-xs uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {recentLogs.slice(0, 8).map((log) => {
                  const student = getStudentInfo(log.studentId);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="py-4">
                        <div className="flex items-center space-x-3">
                          {student.avatar && <img src={student.avatar} className="w-9 h-9 rounded-xl border border-slate-100 dark:border-slate-800 object-cover" alt="" />}
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{student.name}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="text-[10px] font-black px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                          {student.department}
                        </span>
                      </td>
                      <td className="py-4 text-sm text-slate-500 dark:text-slate-400 font-medium">{log.date}</td>
                      <td className="py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${getStatusColor(log.status)} border border-transparent`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => onDelete(log.id)}
                          className="p-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-xl transition-all"
                          title="Delete entry"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-rose-50/50 dark:bg-rose-500/5 border border-rose-100 dark:border-rose-500/20 p-6 rounded-2xl shadow-sm transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              At-Risk Students
            </h4>
          </div>
          {atRiskStudents.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-10 font-medium">All students are above 75% attendance!</p>
          ) : (
            <div className="space-y-4">
              {atRiskStudents.map(student => (
                <div key={student.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-rose-100 dark:border-rose-500/20 flex items-center justify-between group hover:border-rose-300 dark:hover:border-rose-500/50 transition-all">
                  <div className="flex items-center space-x-3">
                    <img src={student.avatar} className="w-10 h-10 rounded-xl object-cover border border-slate-100 dark:border-slate-800" alt="" />
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{student.name}</p>
                      <p className="text-xs font-black text-rose-500 uppercase tracking-tight">{student.percentage}% Attendance</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleSendAlert(student.id)}
                    disabled={alertSent === student.id}
                    className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Notify Parents"
                  >
                    {alertSent === student.id ? (
                      <div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin"></div>
                    ) : (
                      <svg className="w-4 h-4 transition-transform group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
