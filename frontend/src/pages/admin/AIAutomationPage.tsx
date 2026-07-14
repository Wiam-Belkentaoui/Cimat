import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Bot, Brain, Zap, AlertTriangle, CheckCircle2, Clock, TrendingUp,
  FileText, BarChart3, RefreshCw, ChevronRight, Activity, Shield,
  Cpu, Database, Wifi, Target, Play, Pause, Settings, Download,
  Phone, User, Check, X, Edit3, Calendar, Bell, InboxIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

// ── TYPES ───────────────────────────────────────────────────────────────────
interface AIAppointment {
  id: number;
  name: string;
  phone: string;
  service: string;
  date: string;
  source: string;
  status: 'pending' | 'accepted' | 'refused';
  notes?: string;
  created_at: string;
}

// ── MOCK DATA ───────────────────────────────────────────────────────────────
const AUTOMATION_STATS = [
  { label: 'Créneaux auto-planifiés', value: '147', delta: '+23%', up: true, icon: Bot, color: 'purple' },
  { label: 'No-Shows évités', value: '18', delta: 'ce mois', up: true, icon: Shield, color: 'green' },
  { label: 'Temps gagné / jour', value: '3.2h', delta: 'vs manuel', up: true, icon: Clock, color: 'blue' },
  { label: 'Précision OCR', value: '94.2%', delta: '+2.1% vs hier', up: true, icon: Target, color: 'amber' },
];

const RISK_HISTORY = [
  { id:'s1', plate:'1122-D-1', transporter:'Benjelloun Fret', risk:82, time:'14:00', wb:'PB1', action:'called', cargo:'Clinker' },
  { id:'s2', plate:'4567-C-50', transporter:'Atlas Transport', risk:76, time:'11:00', wb:'PB2', action:'notified', cargo:'CPJ 45' },
  { id:'s3', plate:'8833-F-17', transporter:'Rahali Logistik', risk:71, time:'16:00', wb:'PB1', action:'pending', cargo:'CPJ 35' },
];

const MODEL_METRICS = [
  { name: 'Modèle No-Show',    acc: 91.4, f1: 0.88, status: 'live', dataset: 'Kaggle Transport DS · 48k lignes' },
  { name: 'Détection Anomalie', acc: 95.8, f1: 0.93, status: 'live', dataset: 'Kaggle IIoT Sensor DS · 120k lignes' },
  { name: 'OCR Bon de commande',acc: 94.2, f1: 0.92, status: 'live', dataset: 'EasyOCR fine-tuned · 2k docs' },
];

const PIPELINE_STEPS = [
  { label: 'Collecte données capteurs', status: 'done',    time: '00:01' },
  { label: 'Nettoyage & normalisation', status: 'done',    time: '00:03' },
  { label: 'Scoring No-Show IA',        status: 'running', time: '00:08' },
  { label: 'Génération créneaux',       status: 'pending', time: '—' },
  { label: 'Sync ERP / notification',   status: 'pending', time: '—' },
];

const OCR_QUEUE = [
  { ref:'BON-2041', product:'CPJ 45', tonnage:'30t', client:'SNTL', confAvg:96, ready:true },
  { ref:'BON-2042', product:'CPJ 35', tonnage:'?',   client:'Atlas Trans.', confAvg:62, ready:false },
  { ref:'BON-2043', product:'Clinker', tonnage:'40t', client:'Benjelloun', confAvg:88, ready:true },
];

// ── HELPERS ─────────────────────────────────────────────────────────────────
function ColorBadge({ color, children }: { color: string; children: React.ReactNode }) {
  const cls: Record<string, string> = {
    purple: 'bg-purple-100 text-purple-700',
    green:  'bg-green-100 text-green-700',
    blue:   'bg-blue-100 text-blue-700',
    amber:  'bg-amber-100 text-amber-700',
    red:    'bg-red-100 text-red-700',
    orange: 'bg-orange-100 text-orange-700',
  };
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cls[color] || cls.blue}`}>{children}</span>;
}

function MiniBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const colors: Record<string, string> = { green: 'bg-green-500', blue: 'bg-blue-500', amber: 'bg-amber-500', red: 'bg-red-500', purple: 'bg-purple-500' };
  return (
    <div className="w-full bg-slate-100 rounded-full h-1.5">
      <div className={`h-1.5 rounded-full transition-all duration-700 ${colors[color]}`} style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}

function AccBadge({ val }: { val: number }) {
  const color = val >= 90 ? 'text-green-600 bg-green-50 border-green-200' : val >= 80 ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-red-600 bg-red-50 border-red-200';
  return <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${color}`}>{val}%</span>;
}

// ── EDIT MODAL ───────────────────────────────────────────────────────────────
function EditModal({ appt, onSave, onClose }: { appt: AIAppointment; onSave: (id: number, service: string, date: string, notes: string) => void; onClose: () => void }) {
  const [service, setService] = useState(appt.service);
  const [date, setDate] = useState(appt.date);
  const [notes, setNotes] = useState(appt.notes || '');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-slate-900 font-outfit flex items-center gap-2">
            <Edit3 size={18} className="text-blue-600" />
            Modifier le RDV #{appt.id}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Client</label>
            <div className="px-3 py-2 bg-slate-50 rounded-xl text-sm text-slate-700 font-medium border border-slate-200">
              {appt.name} · {appt.phone}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Service</label>
            <select
              value={service}
              onChange={e => setService(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {['Livraison CPJ 35', 'Livraison CPJ 45', "Visite d'usine", 'Consultation technique', 'Clinker', 'Chargement CPJ35', 'Chargement CPJ45'].map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Date & Heure</label>
            <input
              value={date}
              onChange={e => setDate(e.target.value)}
              placeholder="ex: 15/07/2026 à 10h00"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Notes admin</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="Ajoutez une note optionnelle..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => onSave(appt.id, service, date, notes)}
            className="flex-1 py-2.5 bg-[#1F3B57] hover:bg-[#2E5C8A] text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Check size={15} /> Enregistrer & Accepter
          </button>
          <button onClick={onClose} className="px-4 py-2.5 border border-slate-200 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors">
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

// ── COMPONENT ────────────────────────────────────────────────────────────────
export default function AIAutomationPage() {
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [liveLog, setLiveLog] = useState<string[]>([
    '[09:14:02] Système démarré — 3 modèles actifs',
    '[09:15:30] Score No-Show calculé pour 5 créneaux',
    '[09:18:45] OCR traité : BON-2041 → CPJ45 30t (96%)',
  ]);
  const logRef = useRef<HTMLDivElement>(null);
  const [apiOk, setApiOk] = useState(false);
  const [allAppointments, setAllAppointments] = useState<AIAppointment[]>([]);
  const [editingAppt, setEditingAppt] = useState<AIAppointment | null>(null);
  const prevTotal = useRef(0);

  // Derived
  const pending  = allAppointments.filter(a => a.status === 'pending');
  const accepted = allAppointments.filter(a => a.status === 'accepted');
  const refused  = allAppointments.filter(a => a.status === 'refused');

  // ── Fetch all appointments
  const fetchAppointments = async () => {
    try {
      const res = await fetch('/api/appointments');
      if (!res.ok) throw new Error('err');
      const data = await res.json();
      const appts: AIAppointment[] = Array.isArray(data) ? data : (data.appointments || []);
      setAllAppointments(appts);
      setApiOk(true);
      if (appts.length !== prevTotal.current) {
        const newOnes = appts.length - prevTotal.current;
        if (newOnes > 0) {
          const ts = new Date().toLocaleTimeString('fr-FR');
          setLiveLog(l => [...l, `[${ts}] 📥 ${newOnes} nouveau(x) RDV chatbot reçu(s) — total: ${appts.length}`]);
          toast(`📥 Nouveau RDV IA reçu !`, { icon: '🤖', duration: 4000 });
        }
        prevTotal.current = appts.length;
      }
    } catch {
      setApiOk(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const t = setInterval(fetchAppointments, 5000);
    return () => clearInterval(t);
  }, []);

  // ── simulate pipeline
  useEffect(() => {
    if (!pipelineRunning) return;
    const t = setInterval(() => {
      setPipelineStep(prev => {
        if (prev >= PIPELINE_STEPS.length - 1) { setPipelineRunning(false); return prev; }
        const next = prev + 1;
        const ts = new Date().toLocaleTimeString('fr-FR');
        setLiveLog(l => [...l, `[${ts}] ${PIPELINE_STEPS[next].label} — terminé`]);
        return next;
      });
    }, 1600);
    return () => clearInterval(t);
  }, [pipelineRunning]);

  // autoscroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [liveLog]);

  const runPipeline = () => {
    setPipelineStep(0); setPipelineRunning(true);
    const ts = new Date().toLocaleTimeString('fr-FR');
    setLiveLog(l => [...l, `[${ts}] ▶ Pipeline IA démarré manuellement`]);
    toast.success('Pipeline IA lancé');
  };

  // ── Admin actions
  const handleAccept = async (appt: AIAppointment) => {
    try {
      const res = await fetch(`/api/appointments/${appt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'accepted' }),
      });
      if (!res.ok) throw new Error();
      const ts = new Date().toLocaleTimeString('fr-FR');
      setLiveLog(l => [...l, `[${ts}] ✅ RDV #${appt.id} accepté — ${appt.name} → ${appt.service}`]);
      toast.success(`✅ RDV de ${appt.name} accepté ! Il apparaît dans Créneaux Camions.`);
      fetchAppointments();
    } catch {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleRefuse = async (appt: AIAppointment) => {
    try {
      const res = await fetch(`/api/appointments/${appt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'refused' }),
      });
      if (!res.ok) throw new Error();
      const ts = new Date().toLocaleTimeString('fr-FR');
      setLiveLog(l => [...l, `[${ts}] ❌ RDV #${appt.id} refusé — ${appt.name}`]);
      toast.error(`RDV de ${appt.name} refusé.`);
      fetchAppointments();
    } catch {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleSaveEdit = async (id: number, service: string, date: string, notes: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'accepted', service, date, notes }),
      });
      if (!res.ok) throw new Error();
      const ts = new Date().toLocaleTimeString('fr-FR');
      setLiveLog(l => [...l, `[${ts}] ✏️ RDV #${id} modifié & accepté → ${service} — ${date}`]);
      toast.success(`RDV #${id} modifié et accepté !`);
      setEditingAppt(null);
      fetchAppointments();
    } catch {
      toast.error('Erreur lors de la modification');
    }
  };

  return (
    <DashboardLayout>
      {/* Edit Modal */}
      {editingAppt && (
        <EditModal
          appt={editingAppt}
          onSave={handleSaveEdit}
          onClose={() => setEditingAppt(null)}
        />
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 font-outfit">Automatisation IA</h1>
          <p className="text-sm text-slate-500 mt-0.5">Modèles · Pipeline · OCR · Prédictions · Chatbot</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Live chatbot badge */}
          <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border ${apiOk ? 'bg-green-50 border-green-200 text-green-700' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
            <span className={`w-2 h-2 rounded-full ${apiOk ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}/>
            {apiOk ? `Chatbot Live · ${allAppointments.length} RDV` : 'Chatbot hors ligne'}
          </div>
          {pending.length > 0 && (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-300 text-orange-700 text-xs font-bold px-3 py-1.5 rounded-full animate-pulse">
              <Bell size={12} /> {pending.length} RDV en attente
            </div>
          )}
          <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>3 Modèles actifs
          </div>
          <button
            onClick={runPipeline}
            disabled={pipelineRunning}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-sm ${
              pipelineRunning
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#1F3B57] hover:bg-[#2E5C8A] text-white'
            }`}
          >
            {pipelineRunning ? <><RefreshCw size={15} className="animate-spin"/>Traitement...</> : <><Play size={15}/>Lancer le pipeline</>}
          </button>
        </div>
      </div>

      {/* ── PENDING APPOINTMENTS INBOX ──────────────────────────────── */}
      <div className="mb-6 bg-white rounded-2xl border-2 border-orange-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-orange-100 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, #fff7ed, #fff)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
              <Bot size={20} className="text-orange-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 font-outfit flex items-center gap-2">
                📥 Rendez-vous IA — Boîte de réception
                {pending.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 bg-orange-500 text-white text-[10px] font-black rounded-full animate-pulse">
                    {pending.length} en attente
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                RDV reçus du chatbot IA · Landing Page → accepter, modifier ou refuser
              </p>
            </div>
          </div>
          <div className="flex gap-4 text-xs font-bold">
            <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-full">⏳ {pending.length} en attente</span>
            <span className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 rounded-full">✅ {accepted.length} accepté(s)</span>
            <span className="px-3 py-1 bg-red-50 border border-red-200 text-red-700 rounded-full">❌ {refused.length} refusé(s)</span>
          </div>
        </div>

        {pending.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <InboxIcon size={24} className="text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-400">Aucun rendez-vous en attente</p>
            <p className="text-xs text-slate-300 mt-1">Les RDV pris sur la landing page apparaîtront ici en temps réel</p>
          </div>
        ) : (
          <div className="divide-y divide-orange-50">
            {pending.map((appt) => (
              <div key={appt.id} className="p-5 hover:bg-orange-50/30 transition-colors">
                <div className="flex items-start gap-4 flex-wrap">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-black text-sm">{appt.name.charAt(0).toUpperCase()}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold text-slate-900 text-sm">{appt.name}</span>
                      <span className="text-[10px] text-slate-400">·</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone size={10} /> {appt.phone}
                      </span>
                      <ColorBadge color="orange">Chatbot IA</ColorBadge>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-medium">
                        🏗️ {appt.service}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={10} /> {appt.date}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-400 text-[10px]">
                        Reçu le {new Date(appt.created_at).toLocaleString('fr-FR')}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleAccept(appt)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-lg transition-all shadow-sm hover:shadow-md"
                    >
                      <Check size={13} /> Accepter
                    </button>
                    <button
                      onClick={() => setEditingAppt(appt)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg transition-all"
                    >
                      <Edit3 size={13} /> Modifier
                    </button>
                    <button
                      onClick={() => handleRefuse(appt)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-lg transition-all"
                    >
                      <X size={13} /> Refuser
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recently accepted */}
        {accepted.length > 0 && (
          <div className="px-5 py-3 bg-green-50/50 border-t border-green-100">
            <p className="text-[10px] font-black text-green-700 uppercase tracking-wider mb-2">
              ✅ Récemment acceptés — apparaissent dans Créneaux Camions
            </p>
            <div className="flex gap-2 flex-wrap">
              {accepted.slice(-5).map(a => (
                <span key={a.id} className="text-[10px] px-2 py-1 bg-white border border-green-200 text-green-800 rounded-lg font-medium">
                  {a.name} · {a.service}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {AUTOMATION_STATS.map((s, i) => {
          const iconColors: Record<string,string> = { purple:'bg-purple-50 text-purple-600', green:'bg-green-50 text-green-600', blue:'bg-blue-50 text-blue-600', amber:'bg-amber-50 text-amber-600' };
          return (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColors[s.color]}`}>
                  <s.icon size={20}/>
                </div>
                <ColorBadge color={s.color}>{s.delta}</ColorBadge>
              </div>
              <div className="text-2xl font-black text-slate-900 font-outfit">{s.value}</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Body Grid */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* COL 1 + 2 */}
        <div className="lg:col-span-2 space-y-6">

          {/* Models Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-900 font-outfit flex items-center gap-2"><Brain size={18} className="text-purple-600"/>Modèles IA Déployés</h3>
              <button className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1"><Download size={13}/>Rapport</button>
            </div>
            <div className="space-y-4">
              {MODEL_METRICS.map((m, i) => (
                <div key={i} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{m.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1"><Database size={10}/>{m.dataset}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <AccBadge val={m.acc}/>
                      <span className="flex items-center gap-1 text-[10px] font-black text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        <Wifi size={9}/>Live
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1"><span>Précision</span><span>{m.acc}%</span></div>
                      <MiniBar value={m.acc} color="purple"/>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1"><span>F1-Score</span><span>{m.f1}</span></div>
                      <MiniBar value={m.f1 * 100} color="blue"/>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Risk Alerts Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-900 font-outfit flex items-center gap-2 mb-4"><AlertTriangle size={18} className="text-amber-500"/>Créneaux à Risque No-Show</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Camion','Transporteur','Cargo','Heure','PB','Risque IA','Action'].map(h => (
                      <th key={h} className="pb-3 text-left text-[10px] font-black uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {RISK_HISTORY.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 font-black text-[#1F3B57] text-xs">{r.plate}</td>
                      <td className="py-3 text-xs text-slate-600 truncate max-w-[120px]">{r.transporter}</td>
                      <td className="py-3 text-xs text-slate-600">{r.cargo}</td>
                      <td className="py-3 text-xs font-bold text-slate-700">{r.time}</td>
                      <td className="py-3 text-xs text-slate-600">{r.wb}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-1.5">
                            <div className="h-1.5 rounded-full bg-red-500" style={{ width: `${r.risk}%` }}/>
                          </div>
                          <span className="text-xs font-black text-red-600">{r.risk}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        {r.action === 'called'   && <ColorBadge color="green">Appelé</ColorBadge>}
                        {r.action === 'notified' && <ColorBadge color="amber">Notifié</ColorBadge>}
                        {r.action === 'pending'  && (
                          <button onClick={() => toast.success(`Appel initié: ${r.plate}`)}
                            className="text-[10px] font-bold bg-red-50 border border-red-200 text-red-600 px-2 py-0.5 rounded-full hover:bg-red-100 transition-colors">
                            Appeler
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* COL 3 */}
        <div className="space-y-5">

          {/* Pipeline */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-bold text-slate-900 font-outfit text-sm flex items-center gap-2 mb-4"><Cpu size={16} className="text-blue-600"/>Pipeline de Traitement</h3>
            <div className="space-y-2">
              {PIPELINE_STEPS.map((step, i) => {
                const effectiveStatus = pipelineRunning && i === pipelineStep ? 'running'
                  : pipelineRunning && i < pipelineStep ? 'done'
                  : !pipelineRunning && i <= pipelineStep ? 'done'
                  : 'pending';
                return (
                  <div key={i} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${effectiveStatus === 'running' ? 'bg-blue-50 border border-blue-200' : effectiveStatus === 'done' ? 'bg-green-50/50' : 'bg-slate-50/50'}`}>
                    <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center">
                      {effectiveStatus === 'done'    && <CheckCircle2 size={16} className="text-green-500"/>}
                      {effectiveStatus === 'running' && <RefreshCw size={16} className="text-blue-500 animate-spin"/>}
                      {effectiveStatus === 'pending' && <div className="w-4 h-4 rounded-full border-2 border-slate-300"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[11px] font-bold truncate ${effectiveStatus === 'running' ? 'text-blue-700' : effectiveStatus === 'done' ? 'text-slate-700' : 'text-slate-400'}`}>{step.label}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 flex-shrink-0">{step.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* OCR Queue */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-bold text-slate-900 font-outfit text-sm flex items-center gap-2 mb-4"><FileText size={16} className="text-orange-500"/>File OCR</h3>
            <div className="space-y-3">
              {OCR_QUEUE.map((doc, i) => (
                <div key={i} className={`p-3 rounded-xl border-2 ${doc.ready ? 'border-green-200 bg-green-50/30' : 'border-amber-300 bg-amber-50/30'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-900">{doc.ref}</span>
                    <AccBadge val={doc.confAvg}/>
                  </div>
                  <div className="text-[10px] text-slate-600 mb-2">{doc.product} · {doc.tonnage} · {doc.client}</div>
                  {doc.ready
                    ? <button onClick={() => toast.success(`Créneau créé: ${doc.ref}`)} className="w-full py-1.5 bg-[#1F3B57] text-white text-[10px] font-black rounded-lg hover:bg-[#2E5C8A] transition-colors">Créer créneau</button>
                    : <button className="w-full py-1.5 bg-amber-500 text-white text-[10px] font-black rounded-lg hover:bg-amber-600 transition-colors">Corriger ({doc.confAvg}%)</button>
                  }
                </div>
              ))}
            </div>
          </div>

          {/* Live Log */}
          <div className="bg-[#0F172A] rounded-2xl p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold font-mono flex items-center gap-2"><Activity size={14} className="text-green-400"/>Log système</h3>
              <span className="flex h-2 w-2"><span className="animate-ping absolute h-2 w-2 rounded-full bg-green-400 opacity-75"></span><span className="relative h-2 w-2 rounded-full bg-green-500"></span></span>
            </div>
            <div ref={logRef} className="h-36 overflow-y-auto space-y-1 font-mono">
              {liveLog.map((line, i) => (
                <div key={i} className="text-[10px] text-green-300 leading-relaxed">{line}</div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}

