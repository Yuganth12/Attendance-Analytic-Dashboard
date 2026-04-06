import React, { useState, useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area 
} from 'recharts';
import { AttendanceRecord, AttendanceStatus, Student } from '../types';

interface AnalyticsProps {
  logs: AttendanceRecord[];
}

const Analytics: React.FC<AnalyticsProps> = ({ logs }) => {
  const [dateRange, setDateRange] = useState<'7D' | '30D' | 'ALL'>('ALL');

  const filteredLogs = useMemo(() => {
    if (dateRange === 'ALL') return logs;
    const now = new Date();
    const limitDate = new Date();
    limitDate.setDate(now.getDate() - (dateRange === '7D' ? 7 : 30));
    
    return logs.filter(l => new Date(l.date) >= limitDate);
  }, [logs, dateRange]);

  const statusDistribution = useMemo(() => [
    { name: 'Present', value: filteredLogs.filter(l => l.status === AttendanceStatus.PRESENT).length, color: '#10b981' },
    { name: 'Absent', value: filteredLogs.filter(l => l.status === AttendanceStatus.ABSENT).length, color: '#ef4444' },
    { name: 'Late', value: filteredLogs.filter(l => l.status === AttendanceStatus.LATE).length, color: '#f59e0b' },
    { name: 'Excused', value: filteredLogs.filter(l => l.status === AttendanceStatus.EXCUSED).length, color: '#3b82f6' },
  ], [filteredLogs]);

  const logsByDate = useMemo(() => {
    const groups: Record<string, { date: string, P: number, A: number }> = {};
    filteredLogs.forEach(log => {
      if (!groups[log.date]) groups[log.date] = { date: log.date, P: 0, A: 0 };
      if (log.status === AttendanceStatus.PRESENT) groups[log.date].P++;
      else if (log.status === AttendanceStatus.ABSENT) groups[log.date].A++;
    });
    return Object.values(groups).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredLogs]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-end">
        <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          {(['7D', '30D', 'ALL'] as const).map(range => (
            <button 
              key={range}
              onClick={() => setDateRange(range)} 
              className={`px-6 py-2 text-xs font-black rounded-xl transition-all ${dateRange === range ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
            >
              {range === 'ALL' ? 'All Time' : range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black text-slate-800 dark:text-white">Status Distribution</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#fff', border: 'none', borderRadius: '12px' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-10">Daily Attendance Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={logsByDate}>
                <defs>
                  <linearGradient id="colorP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={document.documentElement.classList.contains('dark') ? '#1e293b' : '#f1f5f9'} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#fff', border: 'none', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="P" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorP)" name="Present" />
                <Area type="monotone" dataKey="A" stroke="#ef4444" strokeWidth={3} fill="none" name="Absent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors overflow-hidden">
        <h3 className="text-xl font-black text-slate-800 dark:text-white mb-10">Attendance Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {statusDistribution.map((stat) => (
            <div key={stat.name} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 group transition-all hover:bg-white dark:hover:bg-slate-800 active:scale-95">
              <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">{stat.name}</p>
              <p className="text-3xl font-black text-slate-800 dark:text-white">{stat.value}</p>
              <div className="mt-4 h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-1000" 
                  style={{ backgroundColor: stat.color, width: `${filteredLogs.length > 0 ? (stat.value / filteredLogs.length * 100) : 0}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
