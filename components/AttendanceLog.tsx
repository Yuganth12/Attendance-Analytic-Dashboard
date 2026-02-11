
import React, { useState, useMemo } from 'react';
import { AttendanceRecord, AttendanceStatus, Student } from '../types';

interface AttendanceLogProps {
  logs: AttendanceRecord[];
  students: Student[];
  onUpdate: (id: string, status: AttendanceStatus) => void;
  onDelete: (id: string) => void;
}

const AttendanceLog: React.FC<AttendanceLogProps> = ({ logs, students, onUpdate, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<AttendanceStatus | 'ALL'>('ALL');

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const student = students.find(s => s.id === log.studentId);
      const studentName = student?.name.toLowerCase() || '';
      const dept = student?.department.toLowerCase() || '';
      
      const matchesSearch = studentName.includes(searchTerm.toLowerCase()) || 
                          dept.includes(searchTerm.toLowerCase()) ||
                          log.studentId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filter === 'ALL' || log.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [logs, students, searchTerm, filter]);

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT: return 'bg-emerald-100 text-emerald-700';
      case AttendanceStatus.ABSENT: return 'bg-rose-100 text-rose-700';
      case AttendanceStatus.LATE: return 'bg-amber-100 text-amber-700';
      case AttendanceStatus.EXCUSED: return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStudent = (studentId: string) => {
    return students.find(s => s.id === studentId);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-slate-100 space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Attendance Log</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder="Search by name or department..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="ALL">All Status</option>
            {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left whitespace-nowrap">
          <thead className="sticky top-0 bg-slate-50 z-10">
            <tr className="border-b border-slate-100">
              <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Student Name</th>
              <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Department</th>
              <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredLogs.map((log) => {
              const student = getStudent(log.studentId);
              return (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <img src={student?.avatar} className="w-8 h-8 rounded-full border border-slate-100" alt="" />
                      <span className="font-bold text-slate-800">{student?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-wider border border-indigo-100">
                      {student?.department || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-medium">{log.date}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={log.status}
                      onChange={(e) => onUpdate(log.id, e.target.value as AttendanceStatus)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border-none appearance-none focus:ring-0 transition-all shadow-sm ${getStatusColor(log.status)}`}
                    >
                      {Object.values(AttendanceStatus).map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onDelete(log.id)}
                      className="p-2.5 bg-rose-50 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-xl transition-all shadow-sm"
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
        {filteredLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-semibold">No records found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceLog;
