import React from 'react';
import { LeaveRequest, Student, LeaveRequestStatus } from '../types';

interface LeaveRequestsProps {
  requests: LeaveRequest[];
  students: Student[];
  onUpdateStatus: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  onDeleteRequest: (id: string) => void;
}

const LeaveRequests: React.FC<LeaveRequestsProps> = ({ requests, students, onUpdateStatus, onDeleteRequest }) => {
  const getStudent = (studentId: string) => students.find(s => s.id === studentId);

  const getStatusBadge = (status: LeaveRequestStatus) => {
    switch (status) {
      case LeaveRequestStatus.PENDING:
        return <span className="px-3 py-1 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-amber-100 dark:border-amber-500/20">Pending</span>;
      case LeaveRequestStatus.APPROVED:
        return <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-emerald-100 dark:border-emerald-500/20">Approved</span>;
      case LeaveRequestStatus.REJECTED:
        return <span className="px-3 py-1 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-black rounded-lg uppercase tracking-wider border border-rose-100 dark:border-rose-500/20">Rejected</span>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm min-h-[500px] transition-colors">
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white">Leave Requests</h2>
        <div className="text-sm text-slate-400 dark:text-slate-500 font-medium">{requests.length} Total Requests</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {requests.map(request => {
          const student = getStudent(request.studentId);
          return (
            <div key={request.id} className="relative group p-6 border border-slate-100 dark:border-slate-800 rounded-3xl hover:border-indigo-200 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-50 dark:hover:shadow-none transition-all flex flex-col h-full bg-white dark:bg-slate-900">
              <button
                onClick={() => onDeleteRequest(request.id)}
                title="Delete Request"
                className="absolute -top-3 -right-3 w-8 h-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:scale-110 shadow-sm transition-all z-10 opacity-0 group-hover:opacity-100"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center space-x-3">
                  <img src={student?.avatar || 'https://picsum.photos/100'} className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800" alt="" />
                  <div className="text-left">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight">{student?.name || 'Unknown Student'}</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{student?.department}</p>
                  </div>
                </div>
                {getStatusBadge(request.status)}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span>{request.startDate} to {request.endDate}</span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Reason</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{request.reason}</p>
                </div>
              </div>

              {request.status === LeaveRequestStatus.PENDING && (
                <div className="flex gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    onClick={() => onUpdateStatus(request.id, 'REJECTED')}
                    className="flex-1 py-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-black rounded-xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all uppercase tracking-widest"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => onUpdateStatus(request.id, 'APPROVED')}
                    className="flex-1 py-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all uppercase tracking-widest shadow-lg shadow-emerald-100/50 dark:shadow-none"
                  >
                    Approve
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {requests.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32 text-slate-300 dark:text-slate-700">
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
            <svg className="w-12 h-12 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <p className="font-black text-slate-500 dark:text-slate-600 uppercase tracking-widest">No Leave Requests</p>
        </div>
      )}
    </div>
  );
};

export default LeaveRequests;
