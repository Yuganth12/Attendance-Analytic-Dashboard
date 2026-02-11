
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { AttendanceAnalytics, AttendanceRecord, AttendanceStatus, Student } from '../types';

interface DashboardProps {
  analytics: AttendanceAnalytics[];
  recentLogs: AttendanceRecord[];
  students: Student[];
  onDelete: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ analytics, recentLogs, students, onDelete }) => {
  const stats = [
    { label: 'Avg Attendance', value: '92.4%', trend: '+2.1%', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Students', value: students.length.toString(), trend: '+12', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Absent Today', value: '42', trend: '-5%', color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Late Entries', value: '18', trend: '+4%', color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT: return 'bg-emerald-100 text-emerald-700';
      case AttendanceStatus.ABSENT: return 'bg-rose-100 text-rose-700';
      case AttendanceStatus.LATE: return 'bg-amber-100 text-amber-700';
      case AttendanceStatus.EXCUSED: return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStudentInfo = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student || { name: 'Unknown Student', department: 'N/A', avatar: '' };
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-transform hover:scale-[1.02]">
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${stat.bg} ${stat.color}`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="text-lg font-bold text-slate-800 mb-6">Attendance Trends (Last 14 Days)</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.slice(-14)}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="presentCount" stroke="#4f46e5" fillOpacity={1} fill="url(#colorPresent)" strokeWidth={2} name="Present" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="text-lg font-bold text-slate-800 mb-6">Quick Overview</h4>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Legend verticalAlign="top" height={36}/>
                <Bar dataKey="presentCount" fill="#10b981" name="P" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absentCount" fill="#ef4444" name="A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-lg font-bold text-slate-800">Recent Activity</h4>
          <button className="text-indigo-600 text-sm font-semibold hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="pb-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Student Name</th>
                <th className="pb-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Department</th>
                <th className="pb-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Date</th>
                <th className="pb-4 font-semibold text-slate-400 text-xs uppercase tracking-wider">Status</th>
                <th className="pb-4 font-semibold text-slate-400 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentLogs.slice(0, 8).map((log) => {
                const student = getStudentInfo(log.studentId);
                return (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4">
                      <div className="flex items-center space-x-3">
                        {student.avatar && <img src={student.avatar} className="w-8 h-8 rounded-full border border-slate-100" alt="" />}
                        <span className="text-sm font-bold text-slate-700">{student.name}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-600 rounded-lg">
                        {student.department}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-slate-500">{log.date}</td>
                    <td className="py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => onDelete(log.id)}
                        className="p-2 bg-rose-50 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-xl transition-all"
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
    </div>
  );
};

export default Dashboard;
