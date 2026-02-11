
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface SettingsProps {
  user: User | null;
  onUpdateUser: (updates: Partial<User>) => Promise<void>;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateUser }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    notifications: user?.preferences?.notifications ?? true,
    darkMode: user?.preferences?.darkMode ?? false,
  });

  // Sync state if user prop changes externally
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        notifications: user.preferences?.notifications ?? true,
        darkMode: user.preferences?.darkMode ?? false,
      });
    }
  }, [user]);

  const handleDiscard = () => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        notifications: user.preferences?.notifications ?? true,
        darkMode: user.preferences?.darkMode ?? false,
      });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateUser({
        name: formData.name,
        email: formData.email,
        preferences: {
          notifications: formData.notifications,
          darkMode: formData.darkMode
        }
      });
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = user && (
    formData.name !== user.name ||
    formData.email !== user.email ||
    formData.notifications !== (user.preferences?.notifications ?? true) ||
    formData.darkMode !== (user.preferences?.darkMode ?? false)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
        <h3 className="text-xl font-black text-slate-800 mb-8">Admin Profile</h3>
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-8 pb-8 border-b border-slate-50">
          <div className="relative group">
            <img 
              src={user?.avatar || "https://picsum.photos/seed/admin/200"} 
              className="w-32 h-32 rounded-3xl object-cover shadow-xl shadow-indigo-100 border-4 border-white"
              alt="Profile"
            />
            <button className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 transition-transform">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
          
          <div className="flex-1 space-y-4 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Display Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-700"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">System Role</label>
              <div className="px-4 py-3 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl font-bold inline-block">
                {user?.role || 'ADMIN'}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 space-y-6">
          <h4 className="text-lg font-bold text-slate-800">Preferences</h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <p className="font-bold text-slate-800">Email Notifications</p>
                <p className="text-sm text-slate-500">Receive daily attendance summaries via email.</p>
              </div>
              <button 
                onClick={() => setFormData(prev => ({ ...prev, notifications: !prev.notifications }))}
                className={`w-12 h-6 rounded-full transition-all relative ${formData.notifications ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.notifications ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <p className="font-bold text-slate-800">Dark Mode (Beta)</p>
                <p className="text-sm text-slate-500">Switch between light and dark visual themes.</p>
              </div>
              <button 
                onClick={() => setFormData(prev => ({ ...prev, darkMode: !prev.darkMode }))}
                className={`w-12 h-6 rounded-full transition-all relative ${formData.darkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.darkMode ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex justify-end gap-3">
          <button 
            onClick={handleDiscard}
            disabled={!hasChanges || isSaving}
            className={`px-6 py-3 font-bold transition-colors ${hasChanges ? 'text-indigo-600 hover:text-indigo-800' : 'text-slate-300 cursor-not-allowed'}`}
          >
            Discard Changes
          </button>
          <button 
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className={`px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center min-w-[140px] ${(!hasChanges || isSaving) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isSaving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
