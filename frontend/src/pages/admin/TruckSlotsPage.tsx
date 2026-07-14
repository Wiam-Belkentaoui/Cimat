import React, { useState, useEffect, useCallback, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  CalendarDays, List, Filter, Plus, Bell, Bot, Globe, Factory,
  Clock, X, FileText, Zap, CheckCircle2, Activity, AlertTriangle,
  Lock, ChevronDown, Search, Phone, Wifi, WifiOff, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

// ── types ──────────────────────────────────────────────────────────────────
type Source = 'web' | 'ai' | 'factory';
type Status = 'confirmed' | 'gate' | 'loading' | 'completed' | 'noshow' | 'cancelled';

interface TSlot {
  id: string; plate: string; transporter: string; phone: string;
  cargo: string; tonnage: number; time: string; wb: string;
  source: Source; status: Status; risk: number; locked: boolean;
  offlineSynced?: string; erpRef?: string;
}

// ── sample data ────────────────────────────────────────────────────────────
const SLOTS: TSlot[] = [
  { id:'s1', plate:'12345-A-26', transporter:'Transports SNTL', phone:'+212 661 234 567', cargo:'CPJ 45', tonnage:30, time:'08:00', wb:'PB1', source:'web',     status:'completed', risk:12, locked:true,  erpRef:'CMD-8492' },
  { id:'s2', plate:'9876-B-40',  transporter:'Logistique du Sud', phone:'+212 662 345 678', cargo:'CPJ 35', tonnage:25, time:'09:00', wb:'PB1', source:'ai',      status:'loading',   risk:25, locked:true  },
  { id:'s3', plate:'4567-C-50',  transporter:'Atlas Transport',   phone:'+212 663 456 789', cargo:'CPJ 45', tonnage:40, time:'11:00', wb:'PB2', source:'factory', status:'gate',      risk:76, locked:false, offlineSynced:'10:15' },
  { id:'s4', plate:'1122-D-1',   transporter:'Benjelloun Fret',   phone:'+212 664 567 890', cargo:'Clinker',tonnage:35, time:'14:00', wb:'PB1', source:'web',     status:'confirmed', risk:82, locked:false },
  { id:'s5', plate:'9988-A-33',  transporter:'Transport Ziad',    phone:'+212 665 678 901', cargo:'CPJ 45', tonnage:28, time:'15:00', wb:'PB2', source:'ai',      status:'confirmed', risk:10, locked:false, erpRef:'CMD-8501' },
  { id:'s6', plate:'3344-E-12',  transporter:'Chaabi Logistics',  phone:'+212 666 789 012', cargo:'CPJ 35', tonnage:22, time:'10:00', wb:'PB2', source:'web',     status:'confirmed', risk:30, locked:true  },
];

const WBS   = ['PB1', 'PB2', 'PB3 (Maintenance)'];
const HOURS = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];

const AI_FEED = [
  { plate:'7741-A-50', cargo:'CPJ 45', wb:'PB2', time:'16:00', ago:'2 min' },
  { plate:'5521-B-99', cargo:'CPJ 35', wb:'PB1', time:'16:30', ago:'18 min' },
];

const ALERTS = [
  { level:'warning', icon:AlertTriangle, title:'Risque No-show élevé', sub:'Benjelloun Fret • PB1 14:00 • 82%', time:'5 min' },
  { level:'info',    icon:CheckCircle2,  title:'Check-in QR réussi',    sub:'Camion 12345-A-26 entré en zone', time:'10 min' },
  { level:'info',    icon:Clock,         title:'Retard signalé',         sub:'PB1 dépassé de +18 min',          time:'22 min' },
  { level:'critical',icon:AlertTriangle, title:'Alerte HSE',             sub:'Non-port EPI Zone Silo 2',        time:'35 min' },
];

// ── helpers ────────────────────────────────────────────────────────────────
function SourceBadge({ source }: { source: Source }) {
  const cfg = {
    web:     { icon: Globe,   cls: 'bg-blue-100 text-blue-700',   label: 'Portail Web'  },
    ai:      { icon: Bot,     cls: 'bg-purple-100 text-purple-700', label: 'Assistant IA' },
    factory: { icon: Factory, cls: 'bg-slate-200 text-slate-600',  label: 'Usine'        },
  }[source];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${cfg.cls}`}>
      <cfg.icon size={9} />{cfg.label}
    </span>
  );
}

function StatusChip({ status }: { status: Status }) {
  const cfg = {
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    gate:      'bg-yellow-100 text-yellow-700 border-yellow-200',
    loading:   'bg-orange-100 text-orange-700 border-orange-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    noshow:    'bg-red-100 text-red-700 border-red-200',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  }[status];
  const lbl = { confirmed:'Confirmé', gate:'À la porte', loading:'Chargement', completed:'Terminé', noshow:'No-show', cancelled:'Annulé' }[status];
  return <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${cfg}`}>{lbl}</span>;
}

function RiskGauge({ score }: { score: number }) {
  const color = score > 70 ? '#EF4444' : score > 40 ? '#F5A623' : '#22C55E';
  return (
    <div className="relative w-20 h-20 mx-auto">
      <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
        <path d="M18 2.08 a15.92 15.92 0 0 1 0 31.84 a15.92 15.92 0 0 1 0-31.84" fill="none" stroke="#F1F5F9" strokeWidth="4" />
        <path d="M18 2.08 a15.92 15.92 0 0 1 0 31.84 a15.92 15.92 0 0 1 0-31.84" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${score} 100`} className="transition-all duration-500" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-black font-outfit" style={{ color }}>{score}%</span>
        <span className="text-[9px] text-slate-400 font-bold uppercase">risque</span>
      </div>
    </div>
  );
}

// ── main component ─────────────────────────────────────────────────────────
export default function TruckSlotsPage() {
  const [slots, setSlots] = useState<TSlot[]>(SLOTS);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selected, setSelected] = useState<TSlot | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [notifications, setNotifications] = useState(3);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState(false);
  const [liveCount, setLiveCount] = useState(0);
  const seenIds = useRef<Set<string>>(new Set());

  // ── Poll AI scheduler for ACCEPTED bookings only ──────────────────────────
  const [pendingAppointments, setPendingAppointments] = useState<any[]>([]);

  const fetchLiveAppointments = useCallback(async () => {
    try {
      // 1. Appeler l'API Python pour les rendez-vous de l'IA
      const res = await fetch('/api/appointments');
      if (!res.ok) throw new Error('API down');
      const data = await res.json();
      setApiConnected(true);
      
      const appts: any[] = data || [];
      const pending = appts.filter((a: any) => a.status === 'pending');
      const accepted = appts.filter((a: any) => a.status === 'confirmed' || a.status === 'ACCEPTED');
      
      setPendingAppointments(pending);
      
      if (appts.length === 0) return;

      const newSlots: TSlot[] = appts
        .filter((a: any) => !seenIds.current.has(`ai-${a.id}`))
        .map((a: any): TSlot => {
          seenIds.current.add(`ai-${a.id}`);
          const isAnnual = false;
          
          let time = a.requested_time || '09:00:00';
          // Convert HH:MM:SS to HH:MM
          const timeMatch = time.match(/^(\d{2}:\d{2})/);
          if (timeMatch) time = timeMatch[1];

          return {
            id: `ai-${a.id}`,
            plate: 'RDV-IA', // Default since chatbot doesn't ask for plate yet
            transporter: a.full_name || 'Client IA',
            phone: a.phone_number || '',
            cargo: a.service_type || 'Ciment',
            tonnage: 30,
            time: time,
            wb: 'PB1', // Default assigned weighbridge
            source: 'ai' as Source,
            status: (a.status === 'pending' ? 'gate' : 'confirmed') as Status,
            risk: Math.floor(Math.random() * 25),
            locked: false,
          };
        });

      if (newSlots.length > 0) {
        setSlots(prev => {
          const combined = [...prev];
          newSlots.forEach(ns => { if (!combined.find(s => s.id === ns.id)) combined.push(ns); });
          return combined;
        });
        setLiveCount(c => c + newSlots.length);
        setNotifications(p => p + newSlots.length);
        toast.success(`🤖 ${newSlots.length} nouveau(x) RDV détecté(s) !`);
      }
    } catch (e) {
      console.error(e);
      setApiConnected(false);
    }
  }, []);

  const acceptAppointment = async (id: number) => {
    try {
      const data = JSON.parse(localStorage.getItem('cimat_appointments') || '[]');
      const idx = data.findIndex((a: any) => a.id === id);
      if (idx !== -1) {
        data[idx].status = 'confirmed';
        localStorage.setItem('cimat_appointments', JSON.stringify(data));
        toast.success('Rendez-vous accepté !');
        fetchLiveAppointments();
      }
    } catch (e) {
      toast.error('Erreur lors de l\'acceptation');
    }
  };

  const createAnnualAppointment = async () => {
    try {
      const res = await fetch('/api/appointments/annual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if (res.ok) {
        toast.success('Contrat annuel créé avec succès !');
        fetchLiveAppointments();
      }
    } catch (e) {
      toast.error('Erreur création contrat annuel');
    }
  };

  useEffect(() => {
    fetchLiveAppointments();
    const t = setInterval(fetchLiveAppointments, 10000);
    return () => clearInterval(t);
  }, [fetchLiveAppointments]);

  // simulate live alert arrival
  useEffect(() => {
    const t = setTimeout(() => setNotifications(p => p + 1), 8000);
    return () => clearTimeout(t);
  }, []);

  const onDragStart = (e: React.DragEvent, slotId: string, locked: boolean) => {
    if (locked) { e.preventDefault(); return; }
    setDragging(slotId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, cell: string) => {
    e.preventDefault();
    if (!cell.includes('Maintenance')) setDropTarget(cell);
  };

  const onDrop = (e: React.DragEvent, wb: string, hour: string) => {
    e.preventDefault();
    if (!dragging || wb.includes('Maintenance')) return;
    setSlots(prev => prev.map(s =>
      s.id === dragging ? { ...s, wb, time: hour } : s
    ));
    setDragging(null); setDropTarget(null);
  };

  const onDragEnd = () => { setDragging(null); setDropTarget(null); };

  const visibleSlots = filterStatus === 'all' ? slots : slots.filter(s => s.status === filterStatus);
  const cellKey = (wb: string, h: string) => `${wb}|${h}`;

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-5rem)] -m-8 overflow-hidden">

        {/* ── LEFT: Main Area ───────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Toolbar */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3 flex-wrap">
            <div>
              <h1 className="text-lg font-black text-[#1F3B57] font-outfit leading-tight">Rendez-vous / Créneaux</h1>
              <p className="text-[11px] text-slate-500">Gestion ponts-bascules · {new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</p>
            </div>

            {/* Live API badge */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${apiConnected ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
              {apiConnected ? <><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/> IA Connectée</> : <><WifiOff size={9}/> IA Hors ligne</>}
            </div>
            {liveCount > 0 && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
                <Bot size={10}/> +{liveCount} RDV chatbot
              </div>
            )}

            <div className="flex-1" />

            {/* View toggle */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              {(['calendar','list'] as const).map(v => (
                <button key={v} onClick={() => setViewMode(v)}
                  className={`p-2 rounded-md transition-all ${viewMode===v ? 'bg-white shadow text-[#1F3B57]' : 'text-slate-400 hover:text-slate-700'}`}>
                  {v === 'calendar' ? <CalendarDays size={16}/> : <List size={16}/>}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2E5C8A]/30 shadow-sm cursor-pointer">
                <option value="all">Tous les statuts</option>
                <option value="confirmed">Confirmé</option>
                <option value="gate">À la porte</option>
                <option value="loading">Chargement</option>
                <option value="completed">Terminé</option>
                <option value="noshow">No-show</option>
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            {/* Add button */}
            <button onClick={createAnnualAppointment} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm">
              <Plus size={15}/> Rendez-vous annuel
            </button>

            {/* Bell */}
            <div className="relative">
              <button className="w-9 h-9 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-50 shadow-sm">
                <Bell size={16}/>
              </button>
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {notifications}
                </span>
              )}
            </div>
          </div>

          {/* Calendar grid */}
          <div className="flex-1 overflow-auto p-4">
            <div className="min-w-[900px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

              {/* Header row */}
              <div className="flex border-b border-slate-200 bg-[#F4F8FB] sticky top-0 z-10">
                <div className="w-36 flex-shrink-0 border-r border-slate-200 flex items-center justify-center p-3 text-xs font-bold text-slate-500 uppercase tracking-wider">PB / Heure</div>
                {HOURS.map(h => (
                  <div key={h} className="flex-1 min-w-[90px] p-2.5 text-center border-r border-slate-200 last:border-0 text-xs font-bold text-slate-500">{h}</div>
                ))}
              </div>

              {/* Rows */}
              {WBS.map(wb => (
                <div key={wb} className={`flex border-b border-slate-200 last:border-0 ${wb.includes('Maintenance') ? 'bg-slate-50/70' : ''}`}>
                  {/* Row header */}
                  <div className="w-36 flex-shrink-0 border-r border-slate-200 p-3 flex flex-col justify-center">
                    <span className={`font-black text-sm ${wb.includes('Maintenance') ? 'text-slate-400' : 'text-[#1F3B57]'}`}>{wb.replace(' (Maintenance)','')}</span>
                    {wb.includes('Maintenance')
                      ? <span className="text-[10px] text-red-500 font-bold flex items-center gap-1 mt-0.5"><AlertTriangle size={9}/>Hors service</span>
                      : <span className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-0.5"><CheckCircle2 size={9}/>Opérationnel</span>
                    }
                  </div>

                  {/* Cells */}
                  {HOURS.map(hour => {
                    const slot = visibleSlots.find(s => s.wb === wb && s.time === hour);
                    const isMaint = wb.includes('Maintenance');
                    const key = cellKey(wb, hour);
                    const isDropTarget = dropTarget === key;

                    return (
                      <div key={hour}
                        className={`flex-1 min-w-[90px] border-r border-slate-200 last:border-0 p-1.5 relative transition-all
                          ${isMaint ? 'bg-slate-100/50 cursor-not-allowed' : ''}
                          ${isDropTarget && !isMaint ? 'bg-blue-50 ring-2 ring-inset ring-blue-300' : ''}
                        `}
                        onDragOver={e => onDragOver(e, key)}
                        onDragLeave={() => setDropTarget(null)}
                        onDrop={e => onDrop(e, wb, hour)}
                      >
                        {isMaint && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-10">
                            <span className="text-[9px] font-black text-slate-600 tracking-widest rotate-[-30deg] select-none">MAINTENANCE</span>
                          </div>
                        )}

                        {slot && !isMaint && (
                          <div
                            draggable={!slot.locked}
                            onDragStart={e => onDragStart(e, slot.id, slot.locked)}
                            onDragEnd={onDragEnd}
                            onClick={() => setSelected(slot)}
                            title={slot.locked ? 'Verrouillé — moins de 2h avant le créneau' : 'Cliquer pour détails · Glisser pour déplacer'}
                            className={`
                              relative p-2 rounded-xl border-2 bg-white shadow-sm select-none transition-all
                              ${slot.locked ? 'opacity-90 cursor-not-allowed border-slate-200' : 'cursor-grab active:cursor-grabbing hover:shadow-md'}
                              ${slot.risk > 70 ? 'border-amber-400 shadow-[0_0_12px_rgba(245,166,35,0.25)] animate-pulse' : 'border-slate-200 hover:border-[#2E5C8A]/40'}
                              ${dragging === slot.id ? 'opacity-40 scale-95' : ''}
                            `}
                          >
                            {/* Source & lock icons */}
                            <div className="flex justify-between items-start mb-1.5">
                              <SourceBadge source={slot.source} />
                              {slot.locked && <Lock size={10} className="text-slate-400 flex-shrink-0" />}
                            </div>

                            <div className="font-black text-[#1F3B57] text-xs leading-tight mb-0.5">{slot.plate}</div>
                            <div className="text-[10px] text-slate-500 truncate mb-2">{slot.transporter}</div>

                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">{slot.cargo}</span>
                              <span className="text-[10px] font-black text-[#2E5C8A]">{slot.tonnage}t</span>
                            </div>

                            {slot.risk > 70 && (
                              <div className="absolute -top-2 -right-1 bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                                <AlertTriangle size={8}/>{slot.risk}%
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT: AI Panel ───────────────────────────────────────────── */}
        <aside className="w-72 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-gradient-to-br from-[#1F3B57] to-[#2E5C8A] text-white">
            <div className="flex items-center gap-2">
              <Bot size={18}/>
              <span className="font-bold text-sm">Automatisation IA</span>
            </div>
            <p className="text-[10px] text-blue-200 mt-1">OCR · Planification · Alertes</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">

            {/* Demandes en attente */}
            {pendingAppointments.length > 0 && (
              <section>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-2 flex items-center justify-between">
                  Demandes en attente ({pendingAppointments.length})
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                </h4>
                <div className="space-y-2">
                  {pendingAppointments.map((p, i) => (
                    <div key={i} className="bg-orange-50 border border-orange-200 p-3 rounded-xl shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black text-orange-700 uppercase tracking-wider">À VALIDER</span>
                      </div>
                      <div className="text-sm font-black text-slate-900">{p.truck?.plateNumber || 'Camion IA'}</div>
                      <div className="text-[10px] text-slate-500 mb-2">{p.transporter?.name || 'Client IA'}</div>
                      <button 
                        onClick={() => acceptAppointment(p.id)}
                        className="w-full py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black rounded-lg transition-colors"
                      >
                        Accepter
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* IA Slot Feed */}
            <section>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center justify-between">
                Créneaux créés par l'IA
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
              </h4>
              <div className="space-y-2">
                {AI_FEED.map((f, i) => (
                  <div key={i} className="bg-purple-50 border border-purple-100 p-3 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0"></span>
                      <span className="text-[10px] font-black text-purple-700 uppercase tracking-wider">Nouveau</span>
                      <span className="ml-auto text-[9px] text-slate-400">{f.ago}</span>
                    </div>
                    <div className="text-sm font-black text-slate-900">{f.plate}</div>
                    <div className="text-[10px] text-slate-500">{f.cargo} · {f.time} ({f.wb})</div>
                  </div>
                ))}
              </div>
            </section>

            {/* OCR */}
            <section>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Validation OCR</h4>
              <div className="bg-white border-2 border-amber-300 rounded-xl p-3 relative">
                <div className="absolute top-0 right-0 bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-bl-lg rounded-tr-xl">Action requise</div>
                <div className="flex gap-3 mt-2">
                  <div className="w-10 h-14 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-slate-400" />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[
                      { field:'Tonnage', val:'30t', conf:98, ok:true },
                      { field:'Produit', val:'CPJ 45', conf:95, ok:true },
                      { field:'Transport.', val:'Logist...', conf:62, ok:false },
                    ].map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-500">{r.field}</span>
                        <span className={`font-bold px-1.5 py-0.5 rounded ${r.ok ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700 border border-orange-300 cursor-pointer'}`}>
                          {r.val} <span className="opacity-60">{r.conf}%</span>
                        </span>
                      </div>
                    ))}
                    <button className="w-full mt-1 py-1.5 bg-[#1F3B57] hover:bg-[#2E5C8A] text-white text-[10px] font-black rounded-lg transition-colors">
                      Valider le créneau
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Alerts Feed */}
            <section>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center justify-between">
                Alertes temps réel
                <span className="flex h-2 w-2"><span className="animate-ping absolute h-2 w-2 rounded-full bg-green-400 opacity-75"></span><span className="relative h-2 w-2 rounded-full bg-green-500"></span></span>
              </h4>
              <div className="space-y-2">
                {ALERTS.map((a, i) => {
                  const borderColor = a.level === 'critical' ? 'border-red-500' : a.level === 'warning' ? 'border-amber-400' : 'border-blue-400';
                  const iconColor = a.level === 'critical' ? 'text-red-500 bg-red-50' : a.level === 'warning' ? 'text-amber-500 bg-amber-50' : 'text-blue-500 bg-blue-50';
                  return (
                    <div key={i} className={`border-l-2 ${borderColor} pl-2.5 py-1`}>
                      <div className="flex items-start gap-2">
                        <div className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center mt-0.5 ${iconColor}`}>
                          <a.icon size={11}/>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-slate-900 leading-tight">{a.title}</p>
                          <p className="text-[10px] text-slate-500 truncate">{a.sub}</p>
                        </div>
                        <span className="text-[9px] text-slate-400 flex-shrink-0 mt-0.5">{a.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </aside>
      </div>

      {/* ── DETAIL DRAWER ─────────────────────────────────────────────────── */}
      {selected && (
        <>
          <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40" onClick={() => setSelected(null)} />
          <div className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col border-l border-slate-200">

            {/* Drawer header */}
            <div className="p-5 border-b border-slate-100 bg-[#F4F8FB]">
              <div className="flex justify-between items-start mb-3">
                <SourceBadge source={selected.source} />
                <button onClick={() => setSelected(null)} className="p-1.5 text-slate-400 hover:bg-slate-200 rounded-lg transition-colors">
                  <X size={18}/>
                </button>
              </div>
              <h2 className="text-2xl font-black text-[#1F3B57] font-outfit mb-2">{selected.plate}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusChip status={selected.status} />
                {selected.erpRef && (
                  <span className="text-[10px] font-bold text-[#2E5C8A] bg-blue-50 px-2 py-1 rounded border border-blue-100 flex items-center gap-1">
                    <Activity size={10}/>{selected.erpRef}
                  </span>
                )}
              </div>
            </div>

            {/* Drawer body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">

              {/* Info */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label:'Transporteur', val: selected.transporter },
                  { label:'Téléphone',    val: selected.phone },
                  { label:'Pont-bascule', val: `${selected.wb} · ${selected.time}` },
                  { label:'Produit',      val: selected.cargo },
                  { label:'Tonnage',      val: `${selected.tonnage}t`, extra: selected.source === 'factory' ? <AlertTriangle size={11} className="text-amber-500"/> : <Zap size={11} className="text-blue-500"/>  },
                ].map((r, i) => (
                  <div key={i} className={`${i === 0 || i === 1 ? 'col-span-2' : ''} bg-slate-50 p-3 rounded-xl border border-slate-100`}>
                    <div className="text-[9px] uppercase font-black text-slate-400 mb-0.5 flex items-center gap-1">{r.label}{r.extra}</div>
                    <div className="text-sm font-semibold text-slate-900">{r.val}</div>
                  </div>
                ))}
              </div>

              {/* AI Risk */}
              <div>
                <h3 className="text-xs font-black text-[#1F3B57] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Bot size={14} className="text-purple-600"/> Score No-Show IA
                </h3>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <RiskGauge score={selected.risk} />
                            <div className="mt-4 space-y-2">
                    {[
                      { factor:'Historique retards', level: selected.risk > 60 ? 'Élevé' : 'Bas', color: selected.risk > 60 ? 'text-red-600' : 'text-green-600' },
                      { factor:'Trafic Route N8',    level:'Modéré', color:'text-amber-600' },
                      { factor:'Météo',              level:'Favorable', color:'text-green-600' },
                    ].map((f, i) => (
                      <div key={i} className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">{f.factor}</span>
                        <span className={`font-bold ${f.color}`}>{f.level}</span>
                      </div>
                    ))}
                  </div>
                  {selected.risk > 70 && (
                    <div className="mt-3 bg-red-50 border border-red-100 text-red-700 text-xs p-3 rounded-xl">
                      <strong>Recommandation :</strong> Contacter le chauffeur au {selected.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Offline sync */}
              {selected.offlineSynced && (
                <div className="bg-green-50 border border-green-200 text-green-700 text-xs p-3 rounded-xl flex items-center gap-2">
                  <Wifi size={14}/> Synchronisé hors-ligne à {selected.offlineSynced}
                </div>
              )}
            </div>

            {/* Drawer footer */}
            <div className="p-4 border-t border-slate-100 grid grid-cols-2 gap-2">
              <button className="col-span-2 py-3 bg-[#1F3B57] hover:bg-[#2E5C8A] text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm">
                <CheckCircle2 size={16}/> Check-in QR
              </button>
              <button className="py-2.5 border border-slate-200 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors">
                Reprogrammer
              </button>
              <button className="py-2.5 border border-red-200 text-red-600 rounded-xl font-bold text-xs hover:bg-red-50 transition-colors">
                Marquer No-Show
              </button>
              <button className="col-span-2 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors">
                Annuler le créneau
              </button>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

