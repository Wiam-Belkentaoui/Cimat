import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Clock, Search, Filter, User, FileText, Shield, Settings, LogIn, LogOut } from 'lucide-react';

interface LogEntry {
  id: number;
  timestamp: string;
  action: string;
  user: string;
  role: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

const MOCK_LOGS: LogEntry[] = [
  { id: 1, timestamp: '2026-07-07 14:52:31', action: 'LOGIN', user: 'admin@cimat.ma', role: 'ADMIN', details: 'Connexion réussie depuis 192.168.1.10', severity: 'INFO' },
  { id: 2, timestamp: '2026-07-07 14:48:15', action: 'APPROVE_USER', user: 'admin@cimat.ma', role: 'ADMIN', details: 'Atlas Logistics (ID #3) approuvé', severity: 'INFO' },
  { id: 3, timestamp: '2026-07-07 13:30:02', action: 'APPOINTMENT_CREATED', user: 'transport@express.ma', role: 'TRANSPORTER', details: 'RDV Quai A — 2026-07-08 08:30', severity: 'INFO' },
  { id: 4, timestamp: '2026-07-07 12:15:44', action: 'QR_SCAN_FAILED', user: 'guard@cimat.ma', role: 'SECURITY_GUARD', details: 'QR code invalide — camion 0000-Z-00', severity: 'WARNING' },
  { id: 5, timestamp: '2026-07-07 11:08:22', action: 'BAN_USER', user: 'admin@cimat.ma', role: 'ADMIN', details: 'Ben Ahmed Cargo banni (no-show répété)', severity: 'CRITICAL' },
  { id: 6, timestamp: '2026-07-07 10:00:00', action: 'LOGOUT', user: 'transport@express.ma', role: 'TRANSPORTER', details: 'Session terminée normalement', severity: 'INFO' },
  { id: 7, timestamp: '2026-07-06 18:45:11', action: 'ANOMALY_DETECTED', user: 'SYSTEM', role: 'AI', details: 'Broyeur B2 — vibration critique : 12.4 mm/s', severity: 'CRITICAL' },
  { id: 8, timestamp: '2026-07-06 16:20:00', action: 'APPOINTMENT_CANCELLED', user: 'atlas@logistics.ma', role: 'TRANSPORTER', details: 'RDV APT-0041 annulé', severity: 'WARNING' },
];

const actionIcon = (a: string) => {
  if (a.includes('LOGIN')) return <LogIn size={12} />;
  if (a.includes('LOGOUT')) return <LogOut size={12} />;
  if (a.includes('USER') || a.includes('BAN')) return <User size={12} />;
  if (a.includes('APPOINTMENT')) return <Clock size={12} />;
  if (a.includes('QR')) return <Shield size={12} />;
  return <Settings size={12} />;
};

const severityConfig = {
  INFO: { style: 'bg-blue-100 text-blue-600', dot: 'bg-blue-400' },
  WARNING: { style: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' },
  CRITICAL: { style: 'bg-red-100 text-red-600', dot: 'bg-red-500' },
};

export default function AuditLogPage() {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'CRITICAL'>('ALL');

  const filtered = MOCK_LOGS.filter(l => {
    const matchSearch = l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.user.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase());
    const matchSev = severityFilter === 'ALL' || l.severity === severityFilter;
    return matchSearch && matchSev;
  });

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">Journal d'Audit</h1>
        <p className="text-[14px] text-slate-500 font-medium">Historique complet des actions sur la plateforme</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Aujourd\'hui', value: MOCK_LOGS.length, color: 'text-slate-900' },
          { label: 'Alertes', value: MOCK_LOGS.filter(l => l.severity === 'WARNING').length, color: 'text-yellow-600' },
          { label: 'Critiques', value: MOCK_LOGS.filter(l => l.severity === 'CRITICAL').length, color: 'text-red-600' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Rechercher action, utilisateur, détails..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl text-[13px] border-none outline-none text-slate-700 placeholder-slate-400"
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', 'INFO', 'WARNING', 'CRITICAL'] as const).map(f => (
            <button key={f} onClick={() => setSeverityFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${severityFilter === f ? 'bg-[#1F3B57] text-white' : 'bg-slate-100 text-slate-500'}`}>
              {f === 'ALL' ? 'Tous' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Log table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Horodatage', 'Action', 'Utilisateur', 'Rôle', 'Détails', 'Niveau'].map(h => (
                <th key={h} className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((log, i) => (
              <motion.tr key={log.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="border-b border-slate-50 hover:bg-slate-50 transition-colors last:border-0"
              >
                <td className="px-4 py-3 text-[11px] font-mono text-slate-500">{log.timestamp}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    {actionIcon(log.action)} {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{log.user}</td>
                <td className="px-4 py-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{log.role}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">{log.details}</td>
                <td className="px-4 py-3">
                  <span className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full w-fit ${severityConfig[log.severity].style}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${severityConfig[log.severity].dot}`} />
                    {log.severity}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">Aucun log trouvé</div>
        )}
      </div>
    </DashboardLayout>
  );
}
