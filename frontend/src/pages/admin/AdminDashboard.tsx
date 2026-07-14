import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Truck, Clock, Activity, ArrowUpRight, ArrowDownRight, MapPin, Calendar,
  CheckCircle, Bot, AlertTriangle, TrendingUp, TrendingDown, Zap, Shield,
  Package, BarChart3, Users, RefreshCw, ChevronRight, Bell
} from 'lucide-react';

// ── mock live data ──────────────────────────────────────────────────────────
const HOURLY = [30,52,40,70,48,82,65,78,55,68,45,60];
const WEEK   = [320,410,380,450,390,420,350];
const DAYS   = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

const RECENT_EVENTS = [
  { icon: CheckCircle, color: 'text-green-500 bg-green-50', title: 'Check-in QR réussi', sub: 'Camion 12345-A-26 entré à PB1', time: '2 min' },
  { icon: AlertTriangle, color: 'text-amber-500 bg-amber-50', title: 'Risque No-Show détecté', sub: 'Benjelloun Fret • 82% risque — PB1 14:00', time: '8 min' },
  { icon: Bot, color: 'text-purple-500 bg-purple-50', title: 'Créneau IA créé', sub: 'Transport Ziad • CPJ 45 • PB2 15:00', time: '15 min' },
  { icon: Truck, color: 'text-blue-500 bg-blue-50', title: 'Chargement terminé', sub: 'Camion 9876-B-40 • 25t CPJ 35', time: '22 min' },
  { icon: Shield, color: 'text-red-500 bg-red-50', title: 'Alerte HSE', sub: 'Non-port EPI — Zone Silo 2', time: '35 min' },
];

// ── mini sparkline ──────────────────────────────────────────────────────────
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data), min = Math.min(...data);
  const h = 32, w = 80;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min + 1)) * h}`).join(' ');
  return (
    <svg width={w} height={h} className="opacity-80">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

// ── stat card ──────────────────────────────────────────────────────────────
function StatCard({ title, value, unit, sub, icon: Icon, iconColor, iconBg, trend, trendUp, sparkData, sparkColor, accentBorder }: any) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden ${accentBorder || ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</div>
          <div className="text-3xl font-black text-slate-900 font-outfit flex items-baseline gap-1">
            {value}
            {unit && <span className="text-[14px] font-medium text-slate-400">{unit}</span>}
          </div>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon size={22} className={iconColor} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        {trend && (
          <div className={`flex items-center gap-1 text-[12px] font-bold ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
            {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {trend}
          </div>
        )}
        {sparkData && <Sparkline data={sparkData} color={sparkColor || '#6366f1'} />}
      </div>
      {sub && <div className="text-[11px] text-slate-400 font-medium mt-1">{sub}</div>}
    </div>
  );
}

// ── main ───────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [chartView, setChartView] = useState<'day'|'week'>('day');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await fetch('/api/appointments');
        const data = await res.json();
        if (data.appointments) setAppointments(data.appointments);
      } catch { /* silent */ }
    };
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 10000);
    return () => clearInterval(interval);
  }, []);

  // live "heartbeat" for active indicators
  useEffect(() => { const t = setInterval(() => setTick(p => p + 1), 3000); return () => clearInterval(t); }, []);

  const chartData = chartView === 'day' ? HOURLY : WEEK;
  const chartLabels = chartView === 'day'
    ? ['06','07','08','09','10','11','12','13','14','15','16','17']
    : DAYS;
  const chartMax = Math.max(...chartData);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 font-outfit">Tableau de bord</h1>
          <p className="text-sm text-slate-500 mt-0.5">Vue opérationnelle en temps réel · El Ksiba</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Système Opérationnel
          </div>
          <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Camions aujourd'hui"
          value="34"
          trend="+8% vs hier"
          trendUp
          icon={Truck}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          sparkData={[20,25,30,28,34,31,34]}
          sparkColor="#3b82f6"
        />
        <StatCard
          title="Temps moyen"
          value="24"
          unit="min"
          trend="-12% vs hier"
          trendUp
          icon={Clock}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          sparkData={[30,28,26,27,25,23,24]}
          sparkColor="#f59e0b"
        />
        <StatCard
          title="Tonnes expédiées"
          value="3 528"
          unit="t"
          sub="Objectif : 4 200t"
          icon={Package}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          sparkData={[400,500,450,520,480,510,450]}
          sparkColor="#10b981"
        />
        <StatCard
          title="Rendez-vous IA"
          value={appointments.length || '7'}
          accentBorder="border-l-4 border-l-purple-400"
          icon={Bot}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          trend="Auto-planifiés"
          trendUp
          sparkData={[2,3,2,4,5,6,7]}
          sparkColor="#a855f7"
        />
      </div>

      {/* Body */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-slate-900 font-outfit">Flux des Chargements</h3>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button onClick={() => setChartView('day')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${chartView === 'day' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>Aujourd'hui</button>
              <button onClick={() => setChartView('week')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${chartView === 'week' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}>Semaine</button>
            </div>
          </div>
          <div className="h-52 flex items-end gap-2">
            {chartData.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group cursor-pointer">
                <div className="relative w-full" style={{ height: '180px' }}>
                  <div
                    className="absolute bottom-0 w-full rounded-t-lg transition-all duration-500 group-hover:opacity-80"
                    style={{
                      height: `${(v / chartMax) * 100}%`,
                      background: v === chartMax
                        ? 'linear-gradient(180deg, #1F3B57, #2E5C8A)'
                        : 'linear-gradient(180deg, #E2EEF8, #C5D9EE)'
                    }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400">{chartLabels[i]}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Peak: <strong className="text-slate-900">82 camions</strong> à 11h</span>
            <span>Total: <strong className="text-slate-900">612 t</strong> chargées</span>
          </div>
        </div>

        {/* Events Feed */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-slate-900 font-outfit">Événements Live</h3>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
          </div>
          <div className="space-y-3">
            {RECENT_EVENTS.map((ev, i) => (
              <div key={i} className="flex gap-3 items-start group cursor-pointer">
                <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${ev.color}`}>
                  <ev.icon size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{ev.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{ev.sub}</p>
                </div>
                <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">{ev.time}</span>
              </div>
            ))}
          </div>
          <button className="w-full mt-5 py-2 text-xs font-bold text-[#2E5C8A] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
            Voir tous les événements
          </button>
        </div>

        {/* Weighbridge Status */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-900 font-outfit mb-4">État des Ponts-bascules</h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { name: 'PB1', status: 'Actif', vehicle: '12345-A-26', op: 'CPJ 45 · 30t', pct: 72, color: 'bg-green-500' },
              { name: 'PB2', status: 'En attente', vehicle: '—', op: 'Prochain: 11:00', pct: 0, color: 'bg-blue-400' },
              { name: 'PB3', status: 'Maintenance', vehicle: '—', op: 'Hors service', pct: 0, color: 'bg-slate-300' },
            ].map(pb => (
              <div key={pb.name} className={`p-4 rounded-xl border-2 ${pb.status === 'Actif' ? 'border-green-200 bg-green-50/40' : pb.status === 'En attente' ? 'border-blue-100 bg-blue-50/30' : 'border-slate-200 bg-slate-50'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-black text-slate-900 font-outfit">{pb.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pb.status === 'Actif' ? 'bg-green-200 text-green-800' : pb.status === 'En attente' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'}`}>{pb.status}</span>
                </div>
                <div className="text-sm font-bold text-slate-800 mb-1">{pb.vehicle}</div>
                <div className="text-xs text-slate-500 mb-3">{pb.op}</div>
                <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${pb.color} transition-all`} style={{ width: `${pb.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Objectif + AI appointments */}
        <div className="space-y-4">
          {/* Progress */}
          <div className="bg-[#1F3B57] rounded-2xl p-5 text-white">
            <h3 className="text-sm font-bold text-blue-200 mb-3">Objectif Journalier</h3>
            <div className="text-4xl font-black font-outfit mb-1">84%</div>
            <div className="w-full bg-white/10 rounded-full h-2 mb-2">
              <div className="bg-amber-400 h-2 rounded-full" style={{ width: '84%' }} />
            </div>
            <p className="text-xs text-blue-200">3 528 / 4 200 Tonnes expédiées</p>
          </div>

          {/* AI Appointments */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <Bot size={16} className="text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Créneaux IA récents</h3>
            </div>
            <div className="space-y-2">
              {(appointments.length > 0 ? appointments : [
                { truckPlate: '9988-A-33', product: 'CPJ 45', dock: 'PB2', time: '15:00', date: 'Auj.' },
                { truckPlate: '7741-A-50', product: 'CPJ 35', dock: 'PB1', time: '16:30', date: 'Auj.' },
              ]).slice(0, 3).map((app: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Truck size={13} className="text-purple-600" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{app.truckPlate}</div>
                      <div className="text-[10px] text-slate-400">{app.product} · {app.dock}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-900">{app.time}</div>
                    <div className="text-[10px] text-slate-400">{app.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

