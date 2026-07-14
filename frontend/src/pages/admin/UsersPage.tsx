import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Users, Shield, Truck, Mail, Phone, CheckCircle2, XCircle, Clock, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'APPROVED' | 'PENDING' | 'BANNED';
  company: string;
  joinedAt: string;
}

const MOCK_USERS: UserRecord[] = [
  { id: 1, name: 'Khadija Benali', email: 'admin@cimat.ma', phone: '+212 523 456 789', role: 'ADMIN', status: 'APPROVED', company: 'CIMAT El Ksiba', joinedAt: '2025-01-15' },
  { id: 2, name: 'Transport Express S.A.', email: 'transport@express.ma', phone: '+212 661 234 567', role: 'TRANSPORTER', status: 'APPROVED', company: 'Transport Express', joinedAt: '2025-03-22' },
  { id: 3, name: 'Atlas Logistics', email: 'atlas@logistics.ma', phone: '+212 662 111 222', role: 'TRANSPORTER', status: 'PENDING', company: 'Atlas Logistics', joinedAt: '2026-07-05' },
  { id: 4, name: 'SNTL Casablanca', email: 'sntl@csa.ma', phone: '+212 522 000 111', role: 'TRANSPORTER', status: 'PENDING', company: 'SNTL', joinedAt: '2026-07-06' },
  { id: 5, name: 'Hassan Moussaoui', email: 'guard@cimat.ma', phone: '+212 523 456 790', role: 'SECURITY_GUARD', status: 'APPROVED', company: 'CIMAT El Ksiba', joinedAt: '2025-06-10' },
  { id: 6, name: 'Ben Ahmed Cargo', email: 'cargo@benahmed.ma', phone: '+212 661 777 888', role: 'TRANSPORTER', status: 'BANNED', company: 'Ben Ahmed Cargo', joinedAt: '2024-11-01' },
];

const roleLabel = (r: string) => ({ ADMIN: 'Admin', TRANSPORTER: 'Transporteur', SECURITY_GUARD: 'Gardien', MAINTENANCE_ENGINEER: 'Technicien' }[r] ?? r);
const statusConfig = {
  APPROVED: { label: 'Approuvé', style: 'bg-green-100 text-green-700', icon: <CheckCircle2 size={11} /> },
  PENDING: { label: 'En attente', style: 'bg-yellow-100 text-yellow-700', icon: <Clock size={11} /> },
  BANNED: { label: 'Banni', style: 'bg-red-100 text-red-600', icon: <XCircle size={11} /> },
};

export default function UsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'BANNED'>('ALL');

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.includes(search);
    const matchFilter = filterStatus === 'ALL' || u.status === filterStatus;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id: number, status: UserRecord['status']) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u));
    toast.success(`Statut mis à jour : ${statusConfig[status].label}`);
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">Gestion des Utilisateurs</h1>
        <p className="text-[14px] text-slate-500 font-medium">Gérez les accès et les rôles de la plateforme</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total', value: users.length, color: '#6366F1', bg: '#6366F115' },
          { label: 'En attente', value: users.filter(u => u.status === 'PENDING').length, color: '#F59E0B', bg: '#F59E0B15' },
          { label: 'Approuvés', value: users.filter(u => u.status === 'APPROVED').length, color: '#22C55E', bg: '#22C55E15' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-2xl font-black text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Rechercher par nom, e-mail..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl text-[13px] border-none outline-none text-slate-700 placeholder-slate-400"
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', 'PENDING', 'APPROVED', 'BANNED'] as const).map(f => (
            <button key={f} onClick={() => setFilterStatus(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterStatus === f ? 'bg-[#1F3B57] text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
              {{ ALL: 'Tous', PENDING: 'Attente', APPROVED: 'Approuvés', BANNED: 'Bannis' }[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Utilisateur', 'Rôle', 'Statut', 'Inscrit le', 'Actions'].map(h => (
                <th key={h} className="text-left text-[11px] font-black uppercase tracking-widest text-slate-400 px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((user, i) => (
              <motion.tr key={user.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-slate-50 hover:bg-slate-50 transition-colors last:border-0"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-[11px] flex-shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1"><Mail size={10} />{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-100 text-slate-600">{roleLabel(user.role)}</span>
                </td>
                <td className="px-5 py-3">
                  <span className={`flex items-center gap-1 w-fit text-[10px] font-bold px-2 py-1 rounded-full ${statusConfig[user.status].style}`}>
                    {statusConfig[user.status].icon}{statusConfig[user.status].label}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-400">{user.joinedAt}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1">
                    {user.status !== 'APPROVED' && (
                      <button onClick={() => updateStatus(user.id, 'APPROVED')}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors">
                        Approuver
                      </button>
                    )}
                    {user.status !== 'BANNED' && (
                      <button onClick={() => updateStatus(user.id, 'BANNED')}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors">
                        Bannir
                      </button>
                    )}
                    {user.status === 'BANNED' && (
                      <button onClick={() => updateStatus(user.id, 'APPROVED')}
                        className="px-2.5 py-1.5 text-[11px] font-bold rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors">
                        Réactiver
                      </button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">Aucun utilisateur trouvé</div>
        )}
      </div>
    </DashboardLayout>
  );
}
