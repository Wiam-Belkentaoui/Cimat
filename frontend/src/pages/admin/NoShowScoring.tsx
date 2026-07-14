import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { TrendingDown, AlertTriangle, Trophy, Medal, Filter, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface TransporterScore {
  id: number;
  company: string;
  noShows: number;
  totalAppointments: number;
  noShowRate: number;
  score: number;
  penalty: 'NONE' | 'WARNING' | 'SUSPENSION' | 'BAN';
  lastNoShow?: string;
}

const MOCK_SCORES: TransporterScore[] = [
  { id: 1, company: 'Transport Express S.A.', noShows: 0, totalAppointments: 24, noShowRate: 0, score: 100, penalty: 'NONE' },
  { id: 2, company: 'Ziad Transport', noShows: 1, totalAppointments: 18, noShowRate: 5.5, score: 88, penalty: 'NONE' },
  { id: 3, company: 'Atlas Logistics', noShows: 2, totalAppointments: 12, noShowRate: 16.7, score: 72, penalty: 'WARNING', lastNoShow: '2026-07-03' },
  { id: 4, company: 'SNTL Casablanca', noShows: 3, totalAppointments: 15, noShowRate: 20, score: 58, penalty: 'WARNING', lastNoShow: '2026-07-06' },
  { id: 5, company: 'Logitrans SARL', noShows: 5, totalAppointments: 14, noShowRate: 35.7, score: 32, penalty: 'SUSPENSION', lastNoShow: '2026-07-05' },
  { id: 6, company: 'Ben Ahmed Cargo', noShows: 8, totalAppointments: 10, noShowRate: 80, score: 5, penalty: 'BAN', lastNoShow: '2026-07-06' },
];

const penaltyConfig = {
  NONE: { label: 'Aucune', style: 'bg-green-100 text-green-700' },
  WARNING: { label: 'Avertissement', style: 'bg-yellow-100 text-yellow-700' },
  SUSPENSION: { label: 'Suspendu', style: 'bg-orange-100 text-orange-700' },
  BAN: { label: 'Banni', style: 'bg-red-100 text-red-700' },
};

const scoreColor = (s: number) => s >= 80 ? '#22C55E' : s >= 60 ? '#F59E0B' : s >= 30 ? '#F97316' : '#EF4444';

export default function NoShowScoring() {
  const [search, setSearch] = useState('');

  const filtered = MOCK_SCORES.filter(s =>
    s.company.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => a.score - b.score);

  const chartData = MOCK_SCORES.map(s => ({ name: s.company.split(' ')[0], score: s.score }));

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">No-Show Scoring</h1>
        <p className="text-[14px] text-slate-500 font-medium">Suivi des absences et pénalités par transporteur</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total transporteurs', value: MOCK_SCORES.length, icon: Trophy, color: '#6366F1' },
          { label: 'Avertissements', value: MOCK_SCORES.filter(s => s.penalty === 'WARNING').length, icon: AlertTriangle, color: '#F59E0B' },
          { label: 'Suspensions', value: MOCK_SCORES.filter(s => s.penalty === 'SUSPENSION').length, icon: TrendingDown, color: '#F97316' },
          { label: 'Bannis', value: MOCK_SCORES.filter(s => s.penalty === 'BAN').length, icon: AlertTriangle, color: '#EF4444' },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon size={16} style={{ color: s.color }} />
              <span className="text-xs text-slate-400 font-medium">{s.label}</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 mb-6">
        <h2 className="font-bold text-slate-900 text-sm mb-4">Score de fiabilité par transporteur</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barCategoryGap="30%">
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: any) => [`${v}/100`, 'Score']}
              contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
            />
            <Bar dataKey="score" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={scoreColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 mb-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Rechercher un transporteur..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl text-[13px] border-none outline-none text-slate-700"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['#', 'Transporteur', 'No-shows', 'Taux', 'Score', 'Pénalité', 'Dernier no-show'].map(h => (
                <th key={h} className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, i) => (
              <motion.tr key={t.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                className="border-b border-slate-50 hover:bg-slate-50 transition-colors last:border-0"
              >
                <td className="px-5 py-3">
                  {i === filtered.length - 1 ? (
                    <Medal size={16} className="text-red-400" />
                  ) : i === 0 && filtered[0].score >= 90 ? (
                    <Trophy size={16} className="text-yellow-500" />
                  ) : (
                    <span className="text-sm font-black text-slate-400">#{i + 1}</span>
                  )}
                </td>
                <td className="px-5 py-3 font-semibold text-sm text-slate-800">{t.company}</td>
                <td className="px-5 py-3 text-sm font-bold text-slate-700">{t.noShows} / {t.totalAppointments}</td>
                <td className="px-5 py-3 text-sm font-bold" style={{ color: scoreColor(100 - t.noShowRate) }}>{t.noShowRate.toFixed(1)}%</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${t.score}%`, background: scoreColor(t.score) }} />
                    </div>
                    <span className="text-sm font-black" style={{ color: scoreColor(t.score) }}>{t.score}</span>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${penaltyConfig[t.penalty].style}`}>
                    {penaltyConfig[t.penalty].label}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-400">{t.lastNoShow ?? '—'}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
