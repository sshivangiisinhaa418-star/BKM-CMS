import React, { useEffect, useRef, useState } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  Download,
  Upload,
  Globe,
  Copy,
  Check,
  Activity,
  Shield,
  Database,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatBytes, formatDateTime, type AuditLog, type SystemDiagnostics } from '../types/cms';
import { useToast } from '../components/Toast';

export function SettingsPage() {
  const { notify } = useToast();
  const [tab, setTab] = useState<'general' | 'integration' | 'publishing' | 'diagnostics' | 'audit'>('general');
  const [general, setGeneral] = useState<Record<string, any>>({});
  const [integration, setIntegration] = useState<Record<string, any>>({});
  const [publishing, setPublishing] = useState<Record<string, any>>({});
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [diagnostics, setDiagnostics] = useState<SystemDiagnostics | null>(null);
  const [copied, setCopied] = useState('');
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookResult, setWebhookResult] = useState<string>('');
  const restoreRef = useRef<HTMLInputElement>(null);

  const loadAll = () => {
    Promise.all([api.getSettings(), api.getAuditLogs(), api.getDiagnostics()]).then(([sRes, lRes, dRes]) => {
      setGeneral(sRes.settings.general || {});
      setIntegration(sRes.settings.integration || {});
      setPublishing(sRes.settings.publishing || {});
      setLogs(lRes.logs);
      setDiagnostics(dRes);
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!window.confirm(`Restore backup snapshot containing ${parsed.pages?.length || 0} pages? Current matching pages will be updated inside one transaction.`)) return;
      const res = await api.restoreBackup(parsed);
      notify(`Backup restored successfully (${res.restoredPages} pages updated)`, 'success');
      window.dispatchEvent(new Event('bkm:pages-changed'));
      loadAll();
    } catch (err: any) {
      notify(err.message || 'Invalid backup JSON file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const saveGroup = async (key: string, value: Record<string, any>, label: string) => {
    try {
      await api.saveSetting(key, value);
      notify(`${label} saved successfully`, 'success');
    } catch (err: any) {
      notify(err.message || 'Failed to save settings', 'error');
    }
  };

  const copyText = (txt: string, label: string) => {
    navigator.clipboard.writeText(txt).catch(() => {});
    setCopied(label);
    notify(`Copied ${label}`, 'info');
    setTimeout(() => setCopied(''), 1500);
  };

  const origin = window.location.origin;

  return (
    <div className="p-5 lg:p-8 max-w-[1100px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-brand-600" />
            System Settings & Live Website Integration
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure corporate details, live API endpoints for the existing BKM website, publishing rules, and database backups.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={restoreRef} type="file" accept=".json,application/json" className="hidden" onChange={handleRestoreFile} />
          <button type="button" onClick={() => restoreRef.current?.click()} className="cms-btn-secondary text-xs">
            <Upload className="w-4 h-4" /> Restore Backup
          </button>
          <a href="/api/backup/export" download className="cms-btn-secondary text-xs">
            <Download className="w-4 h-4" /> Export JSON Backup
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {[
          { id: 'general', label: 'General & Company' },
          { id: 'integration', label: 'Website Live API' },
          { id: 'publishing', label: 'Publishing Workflow' },
          { id: 'diagnostics', label: 'System Diagnostics' },
          { id: 'audit', label: 'Activity Audit Log' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition -mb-px ${
              tab === t.id ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="cms-card p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="cms-label">Company Legal Name</label>
              <input type="text" value={general.companyName || ''} onChange={(e) => setGeneral({ ...general, companyName: e.target.value })} className="cms-input" />
            </div>
            <div>
              <label className="cms-label">CIN Number</label>
              <input type="text" value={general.cin || ''} onChange={(e) => setGeneral({ ...general, cin: e.target.value })} className="cms-input font-mono text-xs" />
            </div>
            <div>
              <label className="cms-label">Corporate Website URL</label>
              <input type="url" value={general.websiteUrl || ''} onChange={(e) => setGeneral({ ...general, websiteUrl: e.target.value })} className="cms-input font-mono text-xs" />
            </div>
            <div>
              <label className="cms-label">Corporate Tagline</label>
              <input type="text" value={general.tagline || ''} onChange={(e) => setGeneral({ ...general, tagline: e.target.value })} className="cms-input" />
            </div>
            <div>
              <label className="cms-label">General Contact Email</label>
              <input type="email" value={general.supportEmail || ''} onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })} className="cms-input" />
            </div>
            <div>
              <label className="cms-label">Investor Relations / CS Email</label>
              <input type="email" value={general.investorEmail || ''} onChange={(e) => setGeneral({ ...general, investorEmail: e.target.value })} className="cms-input" />
            </div>
            <div>
              <label className="cms-label">BSE Scrip Code</label>
              <input type="text" value={general.bseScripCode || ''} onChange={(e) => setGeneral({ ...general, bseScripCode: e.target.value })} placeholder="539043" className="cms-input font-mono text-xs" />
            </div>
            <div>
              <label className="cms-label">NSE Symbol</label>
              <input type="text" value={general.nseSymbol || ''} onChange={(e) => setGeneral({ ...general, nseSymbol: e.target.value })} placeholder="BKMINDST" className="cms-input font-mono text-xs" />
            </div>
          </div>
          <div>
            <label className="cms-label">Manufacturing Units</label>
            <input type="text" value={general.manufacturingUnits || ''} onChange={(e) => setGeneral({ ...general, manufacturingUnits: e.target.value })} placeholder="Silvassa & Kolkata" className="cms-input" />
          </div>
          <div>
            <label className="cms-label">Registered Office Address</label>
            <textarea rows={2} value={general.registeredAddress || ''} onChange={(e) => setGeneral({ ...general, registeredAddress: e.target.value })} className="cms-textarea" />
          </div>
          <div className="pt-2 flex justify-end">
            <button type="button" onClick={() => saveGroup('general', general, 'General settings')} className="cms-btn-primary text-xs">
              <Save className="w-3.5 h-3.5" /> Save General Settings
            </button>
          </div>
        </div>
      )}

      {tab === 'integration' && (
        <div className="space-y-5">
          <div className="cms-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Ready-to-Connect Live Content Endpoints</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Connect the existing BKM Industries Limited corporate website to these CORS-enabled JSON endpoints to pull published content updates in real time.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {[
                { label: 'All Published Pages', url: `${origin}/api/public/pages` },
                { label: 'Single Page (e.g. About Us)', url: `${origin}/api/public/pages/who-we-are/about-us` },
                { label: 'Live Header & Footer Navigation', url: `${origin}/api/public/navigation` },
                { label: 'Global Site & SEO Settings', url: `${origin}/api/public/settings` },
              ].map((ep) => (
                <div key={ep.label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800">{ep.label}</div>
                    <div className="text-[11px] font-mono text-brand-700 truncate">{ep.url}</div>
                  </div>
                  <button type="button" onClick={() => copyText(ep.url, ep.label)} className="cms-btn-secondary text-xs py-1 px-2.5">
                    {copied === ep.label ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="cms-card p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-brand-600" /> Webhook & Sync Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="cms-label">Read-Only API Key</label>
                <input type="text" value={integration.apiKey || ''} onChange={(e) => setIntegration({ ...integration, apiKey: e.target.value })} className="cms-input font-mono text-xs" />
              </div>
              <div>
                <label className="cms-label">Cache TTL (Seconds)</label>
                <input type="number" value={integration.cacheTtlSeconds ?? 60} onChange={(e) => setIntegration({ ...integration, cacheTtlSeconds: Number(e.target.value) })} className="cms-input text-xs" />
              </div>
            </div>
            <div>
              <label className="cms-label">Rebuild / Revalidation Webhook URL</label>
              <div className="flex flex-wrap gap-2">
                <input type="url" value={integration.webhookUrl || ''} onChange={(e) => setIntegration({ ...integration, webhookUrl: e.target.value })} placeholder="https://bkmindustries.in/api/revalidate" className="cms-input font-mono text-xs flex-1 min-w-[220px]" />
                <button
                  type="button"
                  disabled={testingWebhook || !integration.webhookUrl}
                  onClick={async () => {
                    setTestingWebhook(true);
                    setWebhookResult('');
                    try {
                      const r = await api.testWebhook(integration.webhookUrl);
                      setWebhookResult(`HTTP ${r.status} ${r.statusText || ''} (${r.latencyMs}ms)`);
                      notify(`Webhook responded: HTTP ${r.status}`, r.ok ? 'success' : 'error');
                    } catch (err: any) {
                      setWebhookResult(`Failed: ${err.message}`);
                      notify(err.message || 'Webhook test failed', 'error');
                    } finally {
                      setTestingWebhook(false);
                    }
                  }}
                  className="cms-btn-secondary text-xs shrink-0"
                >
                  {testingWebhook ? 'Testing...' : 'Test Webhook'}
                </button>
              </div>
              {webhookResult && <div className="text-[11px] font-mono text-slate-600 mt-1.5">{webhookResult}</div>}
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={Boolean(integration.webhookEnabled)} onChange={(e) => setIntegration({ ...integration, webhookEnabled: e.target.checked })} className="rounded border-slate-300 text-brand-600" />
              Automatically fire POST webhook whenever a page is published live
            </label>
            <div className="pt-2 flex justify-end">
              <button type="button" onClick={() => saveGroup('integration', integration, 'Integration settings')} className="cms-btn-primary text-xs">
                <Save className="w-3.5 h-3.5" /> Save Integration Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'publishing' && (
        <div className="cms-card p-6 space-y-4">
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4 p-3 rounded-lg border border-slate-200 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-slate-900">Require Compliance Review Before Publish</div>
                <div className="text-xs text-slate-500">Hold investor disclosures in Review status until approved by a Reviewer or Admin.</div>
              </div>
              <input type="checkbox" checked={Boolean(publishing.requireReviewBeforePublish)} onChange={(e) => setPublishing({ ...publishing, requireReviewBeforePublish: e.target.checked })} className="w-4 h-4 rounded border-slate-300 text-brand-600" />
            </label>
            <label className="flex items-center justify-between gap-4 p-3 rounded-lg border border-slate-200 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-slate-900">Show Last Updated Timestamp on Public Pages</div>
                <div className="text-xs text-slate-500">Expose update timestamps in the live website API payload for statutory disclosures.</div>
              </div>
              <input type="checkbox" checked={Boolean(publishing.showLastUpdatedDate)} onChange={(e) => setPublishing({ ...publishing, showLastUpdatedDate: e.target.checked })} className="w-4 h-4 rounded border-slate-300 text-brand-600" />
            </label>
          </div>
          <div className="pt-2 flex justify-end">
            <button type="button" onClick={() => saveGroup('publishing', publishing, 'Publishing settings')} className="cms-btn-primary text-xs">
              <Save className="w-3.5 h-3.5" /> Save Publishing Settings
            </button>
          </div>
        </div>
      )}

      {tab === 'diagnostics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="cms-card p-4">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Runtime</div>
              <div className="text-lg font-bold text-navy-900 mt-1">{diagnostics?.nodeVersion || '—'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Memory RSS: {diagnostics?.memoryMb ?? 0} MB</div>
            </div>
            <div className="cms-card p-4">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Database Size</div>
              <div className="text-lg font-bold text-navy-900 mt-1">{formatBytes(diagnostics?.database.sizeBytes || 0)}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">SQLite WAL mode</div>
            </div>
            <div className="cms-card p-4">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Auth Mode</div>
              <div className="text-lg font-bold text-emerald-700 mt-1 capitalize">
                {diagnostics?.authMode === 'strict' ? 'Strict RBAC' : 'Studio Optional'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Set AUTH_REQUIRED=true for prod</div>
            </div>
            <div className="cms-card p-4">
              <div className="text-[11px] font-semibold uppercase text-slate-500">Server Uptime</div>
              <div className="text-lg font-bold text-navy-900 mt-1">{Math.floor((diagnostics?.uptimeSeconds || 0) / 60)}m {(diagnostics?.uptimeSeconds || 0) % 60}s</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Auto-prune active</div>
            </div>
          </div>

          <div className="cms-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
              <Database className="w-4 h-4 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900">SQLite Table Row Counts</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y divide-slate-100">
              {Object.entries(diagnostics?.database.tables || {}).map(([name, count]) => (
                <div key={name} className="p-4">
                  <div className="text-[11px] font-mono text-slate-500">{name}</div>
                  <div className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">{count}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="cms-card p-5 space-y-2 text-xs text-slate-600">
            <h4 className="font-bold text-slate-900">Production Security & Scaling Hardening Active</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Security HTTP headers (<code>nosniff</code>, <code>SAMEORIGIN</code>, <code>strict-origin-when-cross-origin</code>) enabled.</li>
              <li>Login brute-force rate limiter (12 attempts / min / IP) and salted <code>scrypt</code> password hashing active.</li>
              <li>Recursive server-side HTML sanitizer strips scripts, iframes, event handlers, and <code>javascript:</code> URLs.</li>
              <li>Optimistic concurrency locking (<code>expectedVersion</code> → HTTP <code>409 Conflict</code>) prevents silent overwrites.</li>
              <li>Role-based access control (<code>viewer &lt; reviewer &lt; editor &lt; admin</code>) enforced on authenticated requests and strictly when <code>AUTH_REQUIRED=true</code>.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="cms-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2 bg-slate-50">
            <Activity className="w-4 h-4 text-brand-600" />
            <h3 className="text-sm font-bold text-slate-900">Recent Administrative Audit Log</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-2.5 text-left font-semibold">Timestamp</th>
                  <th className="px-4 py-2.5 text-left font-semibold">User</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Action</th>
                  <th className="px-4 py-2.5 text-left font-semibold">Target</th>
                  <th className="px-5 py-2.5 text-left font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5 text-slate-500 whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{l.user_name}</td>
                    <td className="px-4 py-2.5"><span className="cms-badge bg-slate-100 text-slate-700">{l.action}</span></td>
                    <td className="px-4 py-2.5 text-slate-800">{l.target_label}</td>
                    <td className="px-5 py-2.5 text-slate-500">{l.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
