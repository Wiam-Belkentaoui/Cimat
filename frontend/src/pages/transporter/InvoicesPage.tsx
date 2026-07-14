import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Eye, CheckCircle2, Clock, AlertTriangle, Euro } from 'lucide-react';
import toast from 'react-hot-toast';

interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  description: string;
}

const MOCK_INVOICES: Invoice[] = [
  { id: '1', number: 'FAC-2026-0047', date: '2026-07-01', dueDate: '2026-07-31', amount: 4800, status: 'PENDING', description: 'Prestation transport — Juillet 2026' },
  { id: '2', number: 'FAC-2026-0038', date: '2026-06-01', dueDate: '2026-06-30', amount: 5200, status: 'PAID', description: 'Prestation transport — Juin 2026' },
  { id: '3', number: 'FAC-2026-0029', date: '2026-05-01', dueDate: '2026-05-31', amount: 3900, status: 'PAID', description: 'Prestation transport — Mai 2026' },
  { id: '4', number: 'FAC-2026-0018', date: '2026-04-01', dueDate: '2026-04-30', amount: 6100, status: 'OVERDUE', description: 'Prestation transport — Avril 2026' },
];

const statusConfig = {
  PAID: { label: 'Payée', style: 'bg-green-500/15 text-green-500', icon: <CheckCircle2 size={12} /> },
  PENDING: { label: 'En attente', style: 'bg-yellow-500/15 text-yellow-500', icon: <Clock size={12} /> },
  OVERDUE: { label: 'En retard', style: 'bg-red-500/15 text-red-500', icon: <AlertTriangle size={12} /> },
};

const totalPaid = MOCK_INVOICES.filter(i => i.status === 'PAID').reduce((s, i) => s + i.amount, 0);
const totalPending = MOCK_INVOICES.filter(i => i.status === 'PENDING').reduce((s, i) => s + i.amount, 0);

export default function InvoicesPage() {
  const [filter, setFilter] = useState<'ALL' | 'PAID' | 'PENDING' | 'OVERDUE'>('ALL');

  const filtered = filter === 'ALL' ? MOCK_INVOICES : MOCK_INVOICES.filter(i => i.status === filter);

  return (
    <div className="min-h-screen p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      <div className="mb-8">
        <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Mes Factures</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Historique de vos paiements et factures CIMAT</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { label: 'Total payé', value: `${totalPaid.toLocaleString('fr-FR')} MAD`, color: '#22C55E', bg: '#22C55E18' },
          { label: 'En attente', value: `${totalPending.toLocaleString('fr-FR')} MAD`, color: '#F59E0B', bg: '#F59E0B18' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl border p-4"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
                <Euro size={14} style={{ color: s.color }} />
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{s.label}</span>
            </div>
            <p className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-5">
        {(['ALL', 'PAID', 'PENDING', 'OVERDUE'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filter === f
                ? 'text-white shadow-md'
                : 'border'
            }`}
            style={{
              background: filter === f ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : 'var(--bg-elevated)',
              borderColor: filter === f ? 'transparent' : 'var(--border-default)',
              color: filter === f ? 'white' : 'var(--text-muted)',
            }}
          >
            {{ ALL: 'Toutes', PAID: 'Payées', PENDING: 'En attente', OVERDUE: 'En retard' }[f]}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((inv, i) => (
          <motion.div
            key={inv.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl border p-4 flex items-center gap-4"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#6366F115' }}>
              <FileText size={18} style={{ color: '#6366F1' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{inv.number}</span>
                <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${statusConfig[inv.status].style}`}>
                  {statusConfig[inv.status].icon} {statusConfig[inv.status].label}
                </span>
              </div>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{inv.description}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Émise le {inv.date} · Échéance {inv.dueDate}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-black text-base" style={{ color: 'var(--text-primary)' }}>
                {inv.amount.toLocaleString('fr-FR')} MAD
              </p>
              <div className="flex items-center gap-1 justify-end mt-1">
                <button onClick={() => toast('Aperçu non disponible en démo')} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10">
                  <Eye size={13} style={{ color: 'var(--text-muted)' }} />
                </button>
                <button onClick={() => toast('Téléchargement disponible en production')} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10">
                  <Download size={13} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
