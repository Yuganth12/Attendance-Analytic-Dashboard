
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
    avatar: user?.avatar || '',
    notifications: user?.preferences?.notifications ?? true,
    darkMode: user?.preferences?.darkMode ?? false,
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
          
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setFormData(prev => ({ ...prev, avatar: dataUrl }));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  // Sync state if user prop changes externally
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        avatar: user.avatar || '',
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
        avatar: user.avatar || '',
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
        avatar: formData.avatar,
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
    formData.avatar !== (user.avatar || '') ||
    formData.notifications !== (user.preferences?.notifications ?? true) ||
    formData.darkMode !== (user.preferences?.darkMode ?? false)
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
        <h3 className="text-xl font-black text-slate-800 dark:text-white mb-10">Admin Profile</h3>
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-10 pb-10 border-b border-slate-50 dark:border-slate-800">
          <div className="relative group">
            <div className="relative">
              <img 
                src={formData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=e0e7ff&color=4f46e5`} 
                className="w-40 h-40 rounded-3xl object-cover shadow-2xl shadow-indigo-100 dark:shadow-none border-4 border-white dark:border-slate-800 transition-all group-hover:scale-[1.02]"
                alt="Profile"
              />
              <div className="absolute inset-0 bg-black/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  type="button"
                  title="Change Profile Picture"
                  onClick={() => document.getElementById('settings-avatar-upload')?.click()}
                  className="p-4 bg-white/90 backdrop-blur text-indigo-600 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
              </div>
            </div>
            <input 
              id="settings-avatar-upload"
              type="file" 
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden" 
            />
          </div>
          
          <div className="flex-1 space-y-6 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest ml-1">Display Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold text-slate-700 dark:text-white transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest ml-1">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold text-slate-700 dark:text-white transition-all"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest ml-1">System Role</label>
              <div className="px-6 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 rounded-xl font-black text-xs inline-block uppercase tracking-wider">
                {user?.role || 'ADMIN'}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-10 space-y-8">
          <h4 className="text-xl font-black text-slate-800 dark:text-white">Preferences</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group flex flex-col p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-indigo-100 dark:hover:border-indigo-500/30 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                  <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                </div>
                <button 
                  onClick={() => setFormData(prev => ({ ...prev, notifications: !prev.notifications }))}
                  className={`w-14 h-7 rounded-full transition-all relative ${formData.notifications ? 'bg-indigo-600 shadow-lg shadow-indigo-500/30' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-sm ${formData.notifications ? 'left-8' : 'left-1'}`}></div>
                </button>
              </div>
              <p className="font-black text-slate-800 dark:text-white uppercase tracking-tight">Email Notifications</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-1 font-medium leading-relaxed">Receive daily attendance summaries and alerts via email.</p>
            </div>

            <div className="group flex flex-col p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 hover:border-indigo-100 dark:hover:border-indigo-500/30 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                  <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                </div>
                <button 
                  onClick={() => setFormData(prev => ({ ...prev, darkMode: !prev.darkMode }))}
                  className={`w-14 h-7 rounded-full transition-all relative ${formData.darkMode ? 'bg-indigo-600 shadow-lg shadow-indigo-500/30' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-sm ${formData.darkMode ? 'left-8' : 'left-1'}`}></div>
                </button>
              </div>
              <p className="font-black text-slate-800 dark:text-white uppercase tracking-tight">Dark Mode</p>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-1 font-medium leading-relaxed">Switch between light and dark visual themes for comfort.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-end gap-6 pt-10 border-t border-slate-50 dark:border-slate-800">
          <button 
            onClick={handleDiscard}
            disabled={!hasChanges || isSaving}
            className={`text-sm font-black uppercase tracking-widest transition-all ${hasChanges ? 'text-slate-400 hover:text-rose-500 dark:text-slate-600 dark:hover:text-rose-400' : 'text-slate-200 dark:text-slate-800 cursor-not-allowed'}`}
          >
            Discard Changes
          </button>
          <button 
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className={`px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 active:scale-95 transition-all text-xs uppercase tracking-widest flex items-center justify-center min-w-[180px] ${(!hasChanges || isSaving) ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
          >
            {isSaving ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Saving...</span>
              </div>
            ) : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
