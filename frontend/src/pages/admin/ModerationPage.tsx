import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { CheckCircle2, XCircle, Clock, Eye, FileText, Truck, Phone, Mail, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface TransporterRequest {
  id: number;
  company: string;
  contact: string;
  email: string;
  phone: string;
  registrationNum: string;
  submittedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  docs: string[];
}

const MOCK_REQUESTS: TransporterRequest[] = [
  {
    id: 1, company: 'Atlas Logistics SARL', contact: 'Youssef Alami',
    email: 'atlas@logistics.ma', phone: '+212 662 111 222',
    registrationNum: 'RC-145782', submittedAt: '2026-07-05',
    status: 'PENDING', docs: ['CMR_Atlas.pdf', 'KBIS_Atlas.pdf', 'Assurance.pdf'],
  },
  {
    id: 2, company: 'SNTL Casablanca', contact: 'Rachid Benkiran',
    email: 'sntl@csa.ma', phone: '+212 522 000 111',
    registrationNum: 'RC-200341', submittedAt: '2026-07-06',
    status: 'PENDING', docs: ['KBIS_SNTL.pdf', 'RC_SNTL.pdf'],
  },
  {
    id: 3, company: 'Ziad Transport', contact: 'Omar Ziad',
    email: 'omar@ziad.ma', phone: '+212 661 333 444',
    registrationNum: 'RC-098712', submittedAt: '2026-07-01',
    status: 'APPROVED', docs: ['CMR_Ziad.pdf', 'KBIS_Ziad.pdf'],
  },
  {
    id: 4, company: 'Ben Ahmed Cargo', contact: 'Samir Ben Ahmed',
    email: 'cargo@benahmed.ma', phone: '+212 661 777 888',
    registrationNum: 'RC-045123', submittedAt: '2026-06-28',
    status: 'REJECTED', docs: ['Docs_incomplets.pdf'],
  },
];

const statusConfig = {
  PENDING: { label: 'En attente', style: 'bg-yellow-100 text-yellow-700', icon: <Clock size={11} /> },
  APPROVED: { label: 'Approuvé', style: 'bg-green-100 text-green-700', icon: <CheckCircle2 size={11} /> },
  REJECTED: { label: 'Rejeté', style: 'bg-red-100 text-red-600', icon: <XCircle size={11} /> },
};

export default function ModerationPage() {
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');

  const updateStatus = (id: number, status: TransporterRequest['status']) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    toast.success(`Transporteur ${status === 'APPROVED' ? 'approuvé ✓' : 'rejeté'}`);
  };

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">Modération Transporteurs</h1>
            <p className="text-[14px] text-slate-500 font-medium">Validez les demandes d'inscription des transporteurs</p>
          </div>
          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2">
            <Clock size={14} className="text-yellow-600" />
            <span className="text-sm font-bold text-yellow-700">{requests.filter(r => r.status === 'PENDING').length} en attente</span>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-[#1F3B57] text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
            {{ ALL: 'Toutes', PENDING: 'En attente', APPROVED: 'Approuvées', REJECTED: 'Rejetées' }[f]}
            {f === 'PENDING' && <span className="ml-1.5 bg-yellow-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
              {requests.filter(r => r.status === 'PENDING').length}
            </span>}
          </button>
        ))}
      </div>

      {/* Request cards */}
      <div className="space-y-4">
        {filtered.map((req, i) => (
          <motion.div key={req.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Building2 size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{req.company}</h3>
                  <p className="text-xs text-slate-400 font-mono">{req.registrationNum} · Soumis le {req.submittedAt}</p>
                </div>
              </div>
              <span className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${statusConfig[req.status].style}`}>
                {statusConfig[req.status].icon}{statusConfig[req.status].label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { icon: Mail, label: req.email },
                { icon: Phone, label: req.phone },
              ].map((c, j) => (
                <div key={j} className="flex items-center gap-2 text-xs text-slate-500">
                  <c.icon size={12} className="text-slate-400 flex-shrink-0" />
                  {c.label}
                </div>
              ))}
            </div>

            {/* Docs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {req.docs.map(doc => (
                <button key={doc} onClick={() => toast(`Aperçu: ${doc}`)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 hover:bg-slate-100 transition-colors">
                  <FileText size={11} className="text-indigo-500" />{doc}
                </button>
              ))}
            </div>

            {req.status === 'PENDING' && (
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => updateStatus(req.id, 'REJECTED')}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all flex items-center justify-center gap-2">
                  <XCircle size={15} /> Rejeter
                </button>
                <button onClick={() => updateStatus(req.id, 'APPROVED')}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}>
                  <CheckCircle2 size={15} /> Approuver
                </button>
              </div>
            )}
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm bg-white rounded-3xl border border-slate-200">
            Aucune demande dans cette catégorie
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
