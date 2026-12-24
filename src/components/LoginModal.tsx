import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { api, setStoredToken } from '../lib/api';
import type { CmsUser } from '../types/cms';
import { useToast } from './Toast';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: CmsUser) => void;
}

export function LoginModal({ open, onClose, onSuccess }: LoginModalProps) {
  const { notify } = useToast();
  const [email, setEmail] = useState('admin@bkmindustries.com');
  const [password, setPassword] = useState('Admin@2026');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.login(email, password);
      setStoredToken(res.token);
      onSuccess(res.user);
      notify(`Signed in as ${res.user.name}`, 'success');
      onClose();
    } catch (err: any) {
      notify(err.message || 'Invalid credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-navy-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">BKM Industries CMS Sign In</h3>
              <p className="text-[11px] text-slate-300">Authenticate to attribute edits & audit logs</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-xs text-blue-800">
            Default Admin: <code>admin@bkmindustries.com</code> / <code>Admin@2026</code>
          </div>
          <div>
            <label className="cms-label">Email Address</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="cms-input" />
          </div>
          <div>
            <label className="cms-label">Password</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="cms-input" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="cms-btn-secondary text-xs">Cancel</button>
            <button type="submit" disabled={loading} className="cms-btn-primary text-xs">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
