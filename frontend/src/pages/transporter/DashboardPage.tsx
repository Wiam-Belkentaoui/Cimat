import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarCheck, Clock, Truck, FileText, QrCode,
  TrendingUp, AlertCircle, CheckCircle2, ChevronRight,
  MapPin, Phone
} from 'lucide-react';
import { useAuthStore } from '../../stores/auth.store';

const stats = [
  { label: 'Rendez-vous confirmés', value: '12', icon: CheckCircle2, color: '#22C55E', bg: '#22C55E18' },
  { label: 'En attente', value: '3', icon: Clock, color: '#F59E0B', bg: '#F59E0B18' },
  { label: 'Ce mois-ci', value: '18', icon: TrendingUp, color: '#3B82F6', bg: '#3B82F618' },
  { label: 'Alertes', value: '1', icon: AlertCircle, color: '#EF4444', bg: '#EF444418' },
];

const upcomingAppointments = [
  { id: 1, dock: 'Quai A', date: 'Demain', time: '08:30', status: 'CONFIRMED', driver: 'M. Benhaddou', truck: '1234-A-50' },
  { id: 2, dock: 'Quai C', date: 'Jeu. 10 Jul', time: '14:00', status: 'PENDING', driver: 'K. Alami', truck: '5678-B-20' },
  { id: 3, dock: 'Quai B', date: 'Ven. 11 Jul', time: '10:00', status: 'CONFIRMED', driver: 'M. Benhaddou', truck: '1234-A-50' },
];

const quickLinks = [
  { label: 'Réserver un créneau', icon: CalendarCheck, path: '/dashboard/slots', color: '#6366F1' },
  { label: 'Mes documents', icon: FileText, path: '/dashboard/documents', color: '#0EA5E9' },
  { label: 'Scanner QR', icon: QrCode, path: '/dashboard/scan', color: '#10B981' },
  { label: 'Mes factures', icon: Truck, path: '/dashboard/invoices', color: '#F97316' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div className="mb-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Bienvenue,
          </p>
          <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
            {user?.name || 'Transporteur'} 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Tableau de bord — CIMAT El Ksiba
          </p>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl p-4 border"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <span className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{stat.value}</span>
            </div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {quickLinks.map((link, i) => (
          <motion.button
            key={link.label}
            onClick={() => navigate(link.path)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + i * 0.06 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="rounded-2xl p-4 border flex flex-col items-start gap-3 text-left transition-all"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${link.color}18` }}>
              <link.icon size={20} style={{ color: link.color }} />
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{link.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Upcoming appointments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl border overflow-hidden"
        style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
      >
        <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <h2 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>Prochains rendez-vous</h2>
          <button
            onClick={() => navigate('/dashboard/slots')}
            className="text-xs font-semibold flex items-center gap-1"
            style={{ color: '#6366F1' }}
          >
            Voir tout <ChevronRight size={12} />
          </button>
        </div>
        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
          {upcomingAppointments.map(appt => (
            <div key={appt.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#6366F118' }}>
                <MapPin size={16} style={{ color: '#6366F1' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{appt.dock}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    appt.status === 'CONFIRMED' ? 'bg-green-500/15 text-green-500' : 'bg-yellow-500/15 text-yellow-500'
                  }`}>{appt.status === 'CONFIRMED' ? 'Confirmé' : 'En attente'}</span>
                </div>
                <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span className="flex items-center gap-1"><Clock size={10} /> {appt.date} à {appt.time}</span>
                  <span className="flex items-center gap-1"><Phone size={10} /> {appt.driver}</span>
                  <span className="flex items-center gap-1"><Truck size={10} /> {appt.truck}</span>
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
