
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { AttendanceRecord, AttendanceStatus } from '../types';

interface AnalyticsProps {
  logs: AttendanceRecord[];
}

const Analytics: React.FC<AnalyticsProps> = ({ logs }) => {
  const statusDistribution = [
    { name: 'Present', value: logs.filter(l => l.status === AttendanceStatus.PRESENT).length, color: '#10b981' },
    { name: 'Absent', value: logs.filter(l => l.status === AttendanceStatus.ABSENT).length, color: '#ef4444' },
    { name: 'Late', value: logs.filter(l => l.status === AttendanceStatus.LATE).length, color: '#f59e0b' },
    { name: 'Excused', value: logs.filter(l => l.status === AttendanceStatus.EXCUSED).length, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h4 className="text-xl font-black text-slate-800 mb-8 text-center">Cumulative Status Distribution</h4>
          <div className="h-[400px]">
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
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {statusDistribution.map((stat) => (
              <div key={stat.name} className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.name}</p>
                <p className="text-2xl font-black text-slate-800">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
