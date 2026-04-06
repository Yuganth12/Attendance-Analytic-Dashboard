
import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AttendanceRecord, AttendanceStatus, Student } from '../types';

interface AttendanceLogProps {
  logs: AttendanceRecord[];
  students: Student[];
  onUpdate: (id: string, status: AttendanceStatus) => void;
  onDelete: (id: string) => void;
  onBulkUpdate?: (ids: string[], status: AttendanceStatus) => void;
}

const AttendanceLog: React.FC<AttendanceLogProps> = ({ logs, students, onUpdate, onDelete, onBulkUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<AttendanceStatus | 'ALL'>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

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
      case AttendanceStatus.PRESENT: return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400';
      case AttendanceStatus.ABSENT: return 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400';
      case AttendanceStatus.LATE: return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400';
      case AttendanceStatus.EXCUSED: return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const getStudent = (studentId: string) => {
    return students.find(s => s.id === studentId);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Attendance Logs', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    const headers = [['Student Name', 'Department', 'Date', 'Status']];
    const data = filteredLogs.map(log => {
      const student = getStudent(log.studentId);
      return [
        student?.name || 'Unknown',
        student?.department || 'N/A',
        log.date,
        log.status
      ];
    });

    autoTable(doc, {
      startY: 36,
      head: headers,
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }, // match indigo
      styles: { fontSize: 10, cellPadding: 4 },
      alternateRowStyles: { fillColor: [248, 250, 252] } // match slate-50
    });

    doc.save('attendance_logs.pdf');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col h-full overflow-hidden transition-colors">
      <div className="p-8 border-b border-slate-100 dark:border-slate-800 space-y-6">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Attendance Log</h2>
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="flex gap-4 flex-1 w-full">
            <div className="relative flex-1">
              <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search by name or department..."
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none dark:text-white transition-all font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-700 dark:text-white font-bold transition-all cursor-pointer"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
            >
              <option value="ALL">All Status</option>
              {Object.values(AttendanceStatus)
                .filter(s => s !== AttendanceStatus.EXCUSED)
                .map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            {selectedIds.size > 0 && onBulkUpdate && (
              <div className="flex items-center gap-3 bg-indigo-50 dark:bg-indigo-500/10 px-4 py-2 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 shadow-sm animate-in fade-in slide-in-from-right-4">
                <span className="text-xs font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">{selectedIds.size} selected</span>
                <select 
                  className="px-3 py-1.5 text-xs border border-indigo-200 dark:border-indigo-500/30 font-black text-indigo-700 dark:text-white rounded-xl bg-white dark:bg-indigo-600 focus:outline-none cursor-pointer uppercase tracking-widest shadow-sm"
                  onChange={(e) => {
                    if (e.target.value) {
                      onBulkUpdate(Array.from(selectedIds), e.target.value as AttendanceStatus);
                      setSelectedIds(new Set());
                      e.target.value = '';
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>Action</option>
                  {Object.values(AttendanceStatus)
                    .filter(s => s !== AttendanceStatus.EXCUSED)
                    .map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <button onClick={handleExportPDF} className="flex items-center gap-2 px-6 py-3.5 bg-slate-800 dark:bg-indigo-600 text-white text-sm font-black rounded-2xl hover:bg-slate-900 dark:hover:bg-indigo-700 active:scale-95 transition-all shadow-xl shadow-slate-200 dark:shadow-none uppercase tracking-widest">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left whitespace-nowrap">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/80 backdrop-blur-md z-10">
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <th className="px-8 py-5">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 text-indigo-600 bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 rounded-lg focus:ring-indigo-500 cursor-pointer transition-all"
                  checked={selectedIds.size === filteredLogs.length && filteredLogs.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedIds(new Set(filteredLogs.map(l => l.id)));
                    else setSelectedIds(new Set());
                  }}
                />
              </th>
              <th className="px-8 py-5 font-black text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-[0.2em]">Student Name</th>
              <th className="px-8 py-5 font-black text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-[0.2em]">Department</th>
              <th className="px-8 py-5 font-black text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-[0.2em]">Date</th>
              <th className="px-8 py-5 font-black text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 font-black text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-[0.2em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
            {filteredLogs.map((log) => {
              const student = getStudent(log.studentId);
              return (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                  <td className="px-8 py-5">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-indigo-600 bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 rounded-lg focus:ring-indigo-500 cursor-pointer transition-all"
                      checked={selectedIds.has(log.id)}
                      onChange={(e) => {
                        const newSet = new Set(selectedIds);
                        if (e.target.checked) newSet.add(log.id);
                        else newSet.delete(log.id);
                        setSelectedIds(newSet);
                      }}
                    />
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      {student?.avatar ? (
                        <img src={student.avatar} className="w-10 h-10 rounded-xl border border-slate-100 dark:border-slate-800 object-cover shadow-sm" alt="" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xs">
                          {student?.name.charAt(0) || '?'}
                        </div>
                      )}
                      <span className="font-bold text-slate-800 dark:text-white tracking-tight">{student?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-lg uppercase tracking-widest border border-indigo-100 dark:border-indigo-500/20">
                      {student?.department || 'N/A'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500 dark:text-slate-400 font-bold">{log.date}</td>
                  <td className="px-8 py-5">
                    <div className="relative inline-block w-36">
                      <select 
                        value={log.status}
                        onChange={(e) => onUpdate(log.id, e.target.value as AttendanceStatus)}
                        className={`w-full px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest cursor-pointer border-none appearance-none focus:ring-0 transition-all shadow-sm ${getStatusColor(log.status)}`}
                      >
                        {Object.values(AttendanceStatus)
                          .filter(s => s !== AttendanceStatus.EXCUSED)
                          .map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => onDelete(log.id)}
                      className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-xl transition-all shadow-sm active:scale-90"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          <div className="flex flex-col items-center justify-center py-32 text-slate-300 dark:text-slate-600">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
              <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="font-black uppercase tracking-widest text-sm">No records found</p>
            <p className="text-xs mt-2 font-medium">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceLog;
