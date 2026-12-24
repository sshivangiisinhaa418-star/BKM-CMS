import React, { useEffect, useState } from 'react';
import { Users, Plus, Trash2, Edit2, ShieldCheck, X } from 'lucide-react';
import { api } from '../lib/api';
import { formatDateTime, type CmsUser } from '../types/cms';
import { useToast } from '../components/Toast';

export function UserManagementPage() {
  const { notify } = useToast();
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsUser | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'editor' as 'admin' | 'editor' | 'reviewer',
    department: 'Corporate Communications',
    status: 'active' as 'active' | 'inactive',
  });

  const load = async () => {
    const res = await api.listUsers();
    setUsers(res.users);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      email: '',
      password: '',
      role: 'editor',
      department: 'Corporate Communications',
      status: 'active',
    });
    setModalOpen(true);
  };

  const openEdit = (u: CmsUser) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      password: '',
      role: u.role,
      department: u.department,
      status: u.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.updateUser(editing.id, form);
        notify(`Updated user "${form.name}"`, 'success');
      } else {
        await api.createUser({ ...form, password: form.password || 'BkmUser@2026' });
        notify(`Created user "${form.name}"`, 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err: any) {
      notify(err.message || 'Failed to save user', 'error');
    }
  };

  const handleDelete = async (u: CmsUser) => {
    if (!window.confirm(`Delete user "${u.name}" (${u.email})?`)) return;
    try {
      await api.deleteUser(u.id);
      notify(`Deleted user "${u.name}"`, 'success');
      await load();
    } catch (err: any) {
      notify(err.message || 'Cannot delete user', 'error');
    }
  };

  const roleBadge = (role: string) => {
    if (role === 'admin') return 'bg-navy-900 text-white';
    if (role === 'editor') return 'bg-brand-50 text-brand-700 border border-brand-200';
    return 'bg-slate-100 text-slate-700 border border-slate-200';
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1200px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-600" />
            User Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage CMS administrators, content editors, and compliance reviewers for BKM Industries Limited.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="cms-btn-accent text-xs">
          <Plus className="w-4 h-4" /> Add CMS User
        </button>
      </div>

      {/* Role Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { role: 'Administrator', desc: 'Full access to all 18 pages, media library, navigation, SEO, users & system settings.' },
          { role: 'Content Editor', desc: 'Edit drafts, upload images & PDFs, and update content across assigned corporate sections.' },
          { role: 'Compliance Reviewer', desc: 'Review investor disclosures, SEBI LODR filings, and governance reports before publishing.' },
        ].map((r) => (
          <div key={r.role} className="cms-card p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-slate-900">{r.role}</div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{r.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="cms-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left font-semibold">User</th>
                <th className="px-4 py-3 text-left font-semibold">Department</th>
                <th className="px-4 py-3 text-left font-semibold">Role</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Last Sign-In</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-900">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{u.department}</td>
                  <td className="px-4 py-3.5">
                    <span className={`cms-badge capitalize ${roleBadge(u.role)}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`cms-badge capitalize ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{formatDateTime(u.lastLogin)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button type="button" onClick={() => openEdit(u)} className="cms-btn-secondary text-xs py-1 px-2.5">
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(u)} className="cms-btn-danger text-xs py-1 px-2">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{editing ? 'Edit CMS User' : 'Add New CMS User'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="cms-label">Full Name</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="cms-input" />
              </div>
              <div>
                <label className="cms-label">Email Address</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="cms-input" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="cms-label">Role</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as any })} className="cms-input">
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="reviewer">Reviewer</option>
                  </select>
                </div>
                <div>
                  <label className="cms-label">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="cms-input">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="cms-label">Department</label>
                <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="cms-input" />
              </div>
              <div>
                <label className="cms-label">{editing ? 'Reset Password (optional)' : 'Initial Password'}</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editing ? 'Leave blank to keep existing password' : 'Minimum 6 characters'}
                  className="cms-input"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="cms-btn-secondary text-xs">Cancel</button>
              <button type="submit" className="cms-btn-primary text-xs">{editing ? 'Save Changes' : 'Create User'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
