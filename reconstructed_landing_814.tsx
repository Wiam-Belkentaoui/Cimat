import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ArrowUpRight, AlertTriangle, MapPin, Globe, MessageCircle, Navigation,
  Shield, Clock, HardHat, Info, Activity, Download, Send, Bot, User, X,
  Moon, Sun, Languages, ChevronDown, Truck, BarChart3, Calendar, Phone,
  CheckCircle2, ArrowRight, Star, Play, Zap, Target, Eye
} from 'lucide-react';
import { useUIStore } from '../../stores/ui.store';
import toast from 'react-hot-toast';

/* ──────────────────────────────────────────────────────────
   3D Tilt Hook
   ────────────────────────────────────────────────────────── */
function use3DTilt(intensity = 15) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({});

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setStyle({
        transform: `perspective(800px) rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg) scale3d(1.03,1.03,1.03)`,
        transition: 'transform 0.1s ease-out',
      });
    };
    const handleLeave = () => {
      setStyle({ transform: 'perspective(800px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)', transition: 'transform 0.4s ease-out' });
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => { el.removeEventListener('mousemove', handleMove); el.removeEventListener('mouseleave', handleLeave); };
  }, [intensity]);

  return { ref, style };
}

/* ──────────────────────────────────────────────────────────
   AI Appointment Chatbot
   ────────────────────────────────────────────────────────── */
type ChatStep = 'greeting' | 'name' | 'phone' | 'service' | 'date' | 'confirm' | 'done';

interface Appointment {
  name: string;
  phone: string;
  service: string;
  date: string;
}

function AIChatbot({ isDark, lang }: { isDark: boolean; lang: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<ChatStep>('greeting');
  const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [appt, setAppt] = useState<Appointment>({ name: '', phone: '', service: '', date: '' });
  const bottomRef = useRef<HTMLDivElement>(null);

  const t = {
    fr: {
      greeting: "Bonjour ! 👋 Je suis l'Assistant IA de CIMAT Atlas. Je peux vous aider à prendre un rendez-vous. Comment vous appelez-vous ?",
      askPhone: (n: string) => `Enchanté ${n} ! Quel est votre numéro de téléphone ?`,
      askService: "Parfait ! Quel service souhaitez-vous ?\n\n1️⃣ Livraison CPJ 35\n2️⃣ Livraison CPJ 45\n3️⃣ Visite d'usine\n4️⃣ Consultation technique",
      askDate: "Quelle date et heure préférez-vous ? (ex: 15/07/2026 à 10h00)",
      confirm: (a: Appointment) => `Parfait ! Voici le récapitulatif :\n\n👤 ${a.name}\n📞 ${a.phone}\n🏗️ ${a.service}\n📅 ${a.date}\n\nTapez "oui" pour confirmer ou "non" pour annuler.`,
      done: "✅ Votre rendez-vous est confirmé et envoyé à l'administration ! Vous recevrez une confirmation par SMS. Merci !",
      cancelled: "❌ Rendez-vous annulé. N'hésitez pas à réessayer !",
      placeholder: "Tapez votre message...",
      title: "Assistant IA CIMAT",
    },
    en: {
      greeting: "Hello! 👋 I'm the CIMAT Atlas AI Assistant. I can help you book an appointment. What is your name?",
      askPhone: (n: string) => `Nice to meet you ${n}! What is your phone number?`,
      askService: "Great! Which service do you need?\n\n1️⃣ CPJ 35 Delivery\n2️⃣ CPJ 45 Delivery\n3️⃣ Factory Tour\n4️⃣ Technical Consultation",
      askDate: "What date and time do you prefer? (e.g., 07/15/2026 at 10:00 AM)",
      confirm: (a: Appointment) => `Perfect! Here's your summary:\n\n👤 ${a.name}\n📞 ${a.phone}\n🏗️ ${a.service}\n📅 ${a.date}\n\nType "yes" to confirm or "no" to cancel.`,
      done: "✅ Your appointment is confirmed and sent to admin! You'll receive an SMS confirmation. Thank you!",
      cancelled: "❌ Appointment cancelled. Feel free to try again!",
      placeholder: "Type your message...",
      title: "CIMAT AI Assistant",
    },
    ar: {
      greeting: "مرحبا! 👋 أنا المساعد الذكي لسيمات أطلس. يمكنني مساعدتك في حجز موعد. ما اسمك؟",
      askPhone: (n: string) => `تشرفنا ${n}! ما هو رقم هاتفك؟`,
      askService: "ممتاز! أي خدمة تحتاج؟\n\n1️⃣ توصيل CPJ 35\n2️⃣ توصيل CPJ 45\n3️⃣ زيارة المصنع\n4️⃣ استشارة تقنية",
      askDate: "ما هو التاريخ والوقت المفضل لديك؟",
      confirm: (a: Appointment) => `ممتاز! ملخص الموعد:\n\n👤 ${a.name}\n📞 ${a.phone}\n🏗️ ${a.service}\n📅 ${a.date}\n\nاكتب "نعم" للتأكيد أو "لا" للإلغاء.`,
      done: "✅ تم تأكيد موعدك وإرساله للإدارة! ستتلقى تأكيدًا عبر الرسائل القصيرة. شكرًا!",
      cancelled: "❌ تم إلغاء الموعد. لا تتردد في المحاولة مرة أخرى!",
      placeholder: "اكتب رسالتك...",
      title: "مساعد سيمات الذكي",
    },
  };

  const tx = t[lang as keyof typeof t] || t.fr;
  const services = ['Livraison CPJ 35', 'Livraison CPJ 45', "Visite d'usine", 'Consultation technique'];

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: 'bot', text: tx.greeting }]);
      setStep('name');
    }
  }, [open]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendAppointmentToAdmin = async (appointment: Appointment) => {
    try {
      await fetch('http://localhost:8000/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointment),
      });
    } catch {
      // Store locally if backend is down
      const existing = JSON.parse(localStorage.getItem('cimat_appointments') || '[]');
      existing.push({ ...appointment, timestamp: new Date().toISOString(), status: 'pending' });
      localStorage.setItem('cimat_appointments', JSON.stringify(existing));
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');

    setTimeout(() => {
      switch (step) {
        case 'name':
          setAppt(prev => ({ ...prev, name: userMsg }));
          setMessages(prev => [...prev, { role: 'bot', text: tx.askPhone(userMsg) }]);
          setStep('phone');
          break;
        case 'phone':
          setAppt(prev => ({ ...prev, phone: userMsg }));
          setMessages(prev => [...prev, { role: 'bot', text: tx.askService }]);
          setStep('service');
          break;
        case 'service': {
          const serviceIdx = parseInt(userMsg) - 1;
          const serviceName = services[serviceIdx] || userMsg;
          setAppt(prev => ({ ...prev, service: serviceName }));
          setMessages(prev => [...prev, { role: 'bot', text: tx.askDate }]);
          setStep('date');
          break;
        }
        case 'date':
          setAppt(prev => {
            const updated = { ...prev, date: userMsg };
            setMessages(p => [...p, { role: 'bot', text: tx.confirm(updated) }]);
            return updated;
          });
          setStep('confirm');
          break;
        case 'confirm':
          if (userMsg.toLowerCase().match(/^(oui|yes|نعم|ok|1)/)) {
            sendAppointmentToAdmin(appt);
            setMessages(prev => [...prev, { role: 'bot', text: tx.done }]);
            setStep('done');
            toast.success('Rendez-vous envoyé à l\'admin !');
          } else {
            setMessages(prev => [...prev, { role: 'bot', text: tx.cancelled }]);
            setStep('done');
          }
          break;
        default:
          setMessages([{ role: 'bot', text: tx.greeting }]);
          setStep('name');
      }
    }, 600);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 group"
        style={{
          background: 'linear-gradient(135deg, #F97316, #EA580C)',
          boxShadow: '0 8px 32px rgba(249,115,22,0.4)',
        }}
      >
        {open ? <X size={28} className="text-white" /> : <MessageCircle size={28} className="text-white" />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
            <span className="text-[8px] font-black text-white">AI</span>
          </span>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div
          className={`fixed bottom-28 right-8 z-50 w-[400px] h-[550px] rounded-3xl shadow-2xl flex flex-col overflow-hidden border transition-all duration-300 animate-in`}
          style={{
            background: isDark ? '#0D1526' : '#FFFFFF',
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
            boxShadow: isDark ? '0 25px 60px rgba(0,0,0,0.5)' : '0 25px 60px rgba(0,0,0,0.15)',
          }}
        >
          {/* Header */}
          <div className="p-5 flex items-center gap-4" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Bot size={22} className="text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-outfit font-bold text-white text-base">{tx.title}</h4>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
                <span className="text-xs text-orange-100 font-medium">Online</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ background: isDark ? '#070C18' : '#F8FAFC' }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-br-md'
                      : isDark
                        ? 'bg-slate-800 text-slate-200 rounded-bl-md border border-slate-700'
                        : 'bg-white text-slate-700 rounded-bl-md border border-slate-200 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {step !== 'done' && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
              <div className="flex justify-start">
                <div className={`px-4 py-3 rounded-2xl rounded-bl-md ${isDark ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t" style={{ borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', background: isDark ? '#0D1526' : '#FFFFFF' }}>
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tx.placeholder}
                disabled={step === 'done'}
                className="flex-1 py-3 px-4 rounded-xl text-sm focus:outline-none disabled:opacity-50"
                style={{
                  background: isDark ? '#131F35' : '#F1F5F9',
                  color: isDark ? '#F0F4FF' : '#0F172A',
                  border: '1px solid transparent',
                }}
              />
              <button
                type="submit"
                disabled={step === 'done' || !input.trim()}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ──────────────────────────────────────────────────────────
   3D Card Component
   ────────────────────────────────────────────────────────── */
function Card3D({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { ref, style } = use3DTilt(12);
  return (
    <div ref={ref} style={{ ...style, transformStyle: 'preserve-3d' }} className={`${className}`}>
      {children}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   Main Landing Page
   ────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme, language, setLanguage } = useUIStore();
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const langLabels: Record<string, string> = { fr: 'FR 🇫🇷', en: 'EN 🇬🇧', ar: 'AR 🇲🇦' };

  // Translations
  const tx = {
    fr: {
      heroTitle1: 'Powering Infrastructure',
      heroTitle2: 'with Precision Engineering.',
      heroSub: 'CIMAT Atlas représente l\'excellence logistique et industrielle, offrant des solutions de ciment haute performance à travers toute la région.',
      cta1: 'Voir l\'Inventaire', cta2: 'Protocoles de Sécurité',
      status: 'Usine Opérationnelle', output: 'Production', fleet: 'Flotte Active',
      catTitle: 'Performance Optimisée', catSub: 'Nos produits CPJ sont formulés pour les conditions climatiques marocaines les plus exigeantes.',
      safety: 'Sécurité Avant Tout', safetyProto: 'Protocole Strict Requis',
      ppe: 'EPI Obligatoire', ppeDesc: 'Casques, gilets haute visibilité et chaussures de sécurité obligatoires.',
      speed: 'Limites de Vitesse', speedDesc: 'Vitesse interne limitée à 20km/h pour tous véhicules logistiques.',
      hazard: 'Zones Dangereuses', hazardDesc: 'Interdiction stricte de fumer à 50m des silos et stockage carburant.',
      schedule: 'Planning Logistique', gateway: 'Passerelle Stratégique',
      gatewayDesc: 'Au cœur de la région pour un déploiement rapide à travers le Maroc.',
      directions: 'Itinéraire', liveView: 'Vue en Direct',
      liveDesc: 'Surveillance en temps réel de la sécurité et de la file d\'attente.',
      waitTime: 'Temps d\'attente actuel : ', waitVal: '15-20 Minutes', waitCap: '. Capacité élevée.',
    },
    en: {
      heroTitle1: 'Powering Infrastructure',
      heroTitle2: 'with Precision Engineering.',
      heroSub: 'CIMAT Atlas represents the pinnacle of logistical and industrial excellence, delivering high-performance cement solutions across the region.',
      cta1: 'View Inventory', cta2: 'Safety Protocols',
      status: 'Factory Operational', output: 'Daily Output', fleet: 'Fleet Active',
      catTitle: 'Engineered Performance', catSub: 'Our specialized CPJ products are formulated for the toughest Moroccan climates.',
      safety: 'Safety First', safetyProto: 'Strict Protocol Required',
      ppe: 'Mandatory PPE', ppeDesc: 'Helmets, high-vis vests, and steel-toe boots at all times.',
      speed: 'Speed Limits', speedDesc: 'Internal site speed limit is 20km/h for all vehicles.',
      hazard: 'Hazard Zones', hazardDesc: 'Strict no-smoking policy within 50m of silos and fuel.',
      schedule: 'Logistics Schedule', gateway: 'Strategic Gateway',
      gatewayDesc: 'Located at the heart of the region for rapid deployment across Morocco.',
      directions: 'Get Directions', liveView: 'Live View',
      liveDesc: 'Site security and loading queue real-time monitoring.',
      waitTime: 'Current loading wait time: ', waitVal: '15-20 Minutes', waitCap: '. Capacity is high.',
    },
    ar: {
      heroTitle1: 'تشغيل البنية التحتية',
      heroTitle2: 'بهندسة دقيقة.',
      heroSub: 'يمثل سيمات أطلس قمة التميز اللوجستي والصناعي، حيث يقدم حلول الأسمنت عالية الأداء عبر المنطقة.',
      cta1: 'عرض المخزون', cta2: 'بروتوكولات السلامة',
      status: 'المصنع يعمل', output: 'الإنتاج اليومي', fleet: 'الأسطول النشط',
      catTitle: 'أداء هندسي', catSub: 'منتجاتنا مصممة لأقسى الظروف المناخية المغربية.',
      safety: 'السلامة أولاً', safetyProto: 'بروتوكول صارم مطلوب',
      ppe: 'معدات الحماية إلزامية', ppeDesc: 'الخوذ والسترات العاكسة وأحذية السلامة إلزامية.',
      speed: 'حدود السرعة', speedDesc: 'السرعة الداخلية محددة بـ 20 كم/ساعة.',
      hazard: 'مناطق خطرة', hazardDesc: 'ممنوع التدخين ضمن 50 متر من الصوامع.',
      schedule: 'جدول اللوجستيات', gateway: 'بوابة استراتيجية',
      gatewayDesc: 'في قلب المنطقة للانتشار السريع عبر المغرب.',
      directions: 'الاتجاهات', liveView: 'بث مباشر',
      liveDesc: 'مراقبة أمن الموقع وطابور التحميل في الوقت الفعلي.',
      waitTime: 'وقت الانتظار الحالي: ', waitVal: '15-20 دقيقة', waitCap: '. السعة عالية.',
    },
  };

  const t = tx[language as keyof typeof tx] || tx.fr;

  const bgBase = isDark ? '#070C18' : '#F8FAFC';
  const bgSurface = isDark ? '#0D1526' : '#FFFFFF';
  const bgElevated = isDark ? '#131F35' : '#F1F5F9';
  const textPrimary = isDark ? '#F0F4FF' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#475569';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <div className="min-h-screen" style={{ background: bgBase, color: textPrimary, fontFamily: "'Inter', sans-serif" }}>

      {/* ─── HEADER ─── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: scrolled
            ? (isDark ? 'rgba(7,12,24,0.97)' : 'rgba(255,255,255,0.97)')
            : isDark ? 'rgba(7,12,24,0.3)' : 'rgba(255,255,255,0.15)',
          backdropFilter: 'blur(20px)',
          borderBottom: scrolled ? `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'}` : '1px solid transparent',
          boxShadow: scrolled ? (isDark ? '0 4px 40px rgba(0,0,0,0.4)' : '0 4px 30px rgba(0,0,0,0.08)') : 'none',
        }}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-20">

            {/* ── Logo ── */}
            <div
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              {/* Flame icon badge */}
              <div
                className="relative w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300"
                style={{ background: 'linear-gradient(145deg, #1a2a4a, #0f1c36)', boxShadow: '0 4px 18px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)' }}
              >
                {/* Orange arc top */}
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Horseshoe arc */}
                  <path d="M6 20 A10 10 0 0 1 26 20" stroke="#3B6FA0" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                  {/* Left flame */}
                  <path d="M11 20 C11 16 13 14 12 11 C13.5 13 15 14.5 14 17.5 C14.5 16 15.5 15 15 13 C16.5 15 16.5 17 15.5 20Z" fill="#E86A2C"/>
                  {/* Center flame (taller) */}
                  <path d="M14.5 20 C14 15.5 16 13 15 9 C17 12 18.5 14 17.5 17.5 C18 16 19 15 18.5 12.5 C20.5 15.5 20 18 18.5 20Z" fill="#F97316"/>
                  {/* Right flame */}
                  <path d="M18 20 C18 16.5 20 15 19.5 12 C21 14 22 15.5 21 18.5 C21.5 17 22.5 16.5 22 14.5 C23.5 16.5 23 18.5 21.5 20Z" fill="#E86A2C"/>
                </svg>
              </div>

              {/* Text */}
              <div className="flex flex-col leading-none">
                <span
                  className="font-outfit font-black text-xl tracking-tight"
                  style={{
                    color: (scrolled && !isDark) ? '#0F172A' : '#FFFFFF',
                    textShadow: (scrolled && !isDark) ? 'none' : '0 1px 3px rgba(0,0,0,0.3)',
                    letterSpacing: '-0.01em',
                    transition: 'color 0.3s ease',
                  }}
                >
                  CIMAT
                </span>
                <span
                  className="font-outfit text-[10px] font-medium tracking-[0.18em] uppercase"
                  style={{
                    color: (scrolled && !isDark) ? '#F97316' : 'rgba(255,255,255,0.65)',
                    marginTop: '1px',
                    transition: 'color 0.3s ease',
                  }}
                >
                  Ciments de l'Atlas
                </span>
              </div>
            </div>

            {/* ── Nav Links ── */}
            <nav className="hidden lg:flex gap-1 items-center">
              {[
                { label: language === 'ar' ? 'المنتجات' : language === 'fr' ? 'Produits' : 'Products', href: '#products' },
                { label: language === 'ar' ? 'السلامة' : language === 'fr' ? 'Sécurité' : 'Safety', href: '#safety' },
                { label: language === 'ar' ? 'الجدول' : language === 'fr' ? 'Planning' : 'Schedule', href: '#schedule' },
                { label: language === 'ar' ? 'الموقع' : language === 'fr' ? 'Localisation' : 'Location', href: '#location' },
              ].map(item => (
                <a
                  key={item.href}
                  href={item.href}
                  className="relative px-4 py-2 text-sm font-semibold font-outfit rounded-lg transition-all duration-200 group/link"
                  style={{ color: 'rgba(255,255,255,0.82)' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = '#FFFFFF';
                    (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.1)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.82)';
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  {item.label}
                  <span className="absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-orange-400 scale-x-0 group-hover/link:scale-x-100 transition-transform duration-200 origin-left" />
                </a>
              ))}
            </nav>

            {/* ── Controls ── */}
            <div className="flex items-center gap-2">

              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setLangOpen(!langOpen)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold font-outfit transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.25)',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#F97316';
                    (e.currentTarget as HTMLElement).style.background = 'rgba(249,115,22,0.2)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.25)';
                    (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)';
                  }}
                >
                  <Languages size={15} />
                  <span className="hidden sm:inline">{langLabels[language] || 'FR 🇫🇷'}</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
                </button>

                {langOpen && (
                  <div
                    className="absolute top-full right-0 mt-2 rounded-xl shadow-2xl overflow-hidden"
                    style={{
                      background: isDark ? '#131F35' : '#1E293B',
                      border: '1px solid rgba(255,255,255,0.12)',
                      minWidth: '130px',
                      zIndex: 100,
                      boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    }}
                  >
                    {Object.entries(langLabels).map(([code, label]) => (
                      <button
                        key={code}
                        onClick={() => { setLanguage(code as any); setLangOpen(false); }}
                        className="w-full px-4 py-3 text-left text-sm font-semibold font-outfit flex items-center gap-2 transition-all duration-150"
                        style={{
                          color: '#E2E8F0',
                          background: language === code ? 'rgba(249,115,22,0.2)' : 'transparent',
                          borderLeft: language === code ? '3px solid #F97316' : '3px solid transparent',
                        }}
                        onMouseEnter={e => { if (language !== code) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; }}
                        onMouseLeave={e => { if (language !== code) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dark / Light Toggle */}
              <button
                onClick={toggleTheme}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = '#F97316';
                  (e.currentTarget as HTMLElement).style.background = 'rgba(249,115,22,0.2)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.25)';
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)';
                }}
              >
                {isDark
                  ? <Sun size={17} style={{ color: '#FBBF24' }} />
                  : <Moon size={17} style={{ color: '#FFFFFF' }} />
                }
              </button>

              {/* Contact CTA */}
              <button
                onClick={() => navigate('/auth')}
                className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white font-outfit"
                style={{
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  boxShadow: '0 4px 20px rgba(249,115,22,0.45)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(249,115,22,0.65)';
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1.06)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(249,115,22,0.45)';
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                }}
              >
                <Phone size={14} />
                {language === 'ar' ? 'اتصل بنا' : language === 'fr' ? 'Nous Contacter' : 'Contact Us'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ─── HERO ─── */}
      <section className="relative pt-20 min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/hero_bg.png" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: isDark ? 'rgba(7,12,24,0.75)' : 'rgba(15,23,42,0.6)' }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${isDark ? 'rgba(7,12,24,0.95)' : 'rgba(15,23,42,0.85)'} 0%, transparent 70%)` }} />
        </div>

        {/* Animated Orbs */}
        <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] rounded-full opacity-20 blur-[120px] animate-pulse" style={{ background: 'radial-gradient(circle, #F97316, transparent)' }} />
        <div className="absolute bottom-[10%] left-[5%] w-[400px] h-[400px] rounded-full opacity-10 blur-[100px] animate-pulse" style={{ background: 'radial-gradient(circle, #0EA5E9, transparent)', animationDelay: '2s' }} />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 w-full py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full mb-8" style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)' }}>
                <span className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_10px_#4ADE80]" />
                <span className="text-xs font-bold text-orange-300 uppercase tracking-wider font-outfit">{t.status}</span>
              </div>

              <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.05] mb-8 font-outfit">
                {t.heroTitle1}<br />
                <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-amber-500 bg-clip-text text-transparent">{t.heroTitle2}</span>
              </h1>

              <p className="text-lg text-slate-300 mb-12 max-w-xl leading-relaxed">{t.heroSub}</p>

              <div className="flex flex-wrap gap-4">
                <button className="px-8 py-4 rounded-2xl font-bold text-white flex items-center gap-3 text-base transition-all hover:scale-105 hover:shadow-2xl" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)', boxShadow: '0 8px 30px rgba(249,115,22,0.35)' }}>
                  {t.cta1} <ArrowUpRight size={20} />
                </button>
                <button className="px-8 py-4 rounded-2xl font-bold text-white border border-white/20 hover:bg-white/10 transition-all text-base backdrop-blur-sm">
                  {t.cta2}
                </button>
              </div>
            </div>

            {/* 3D Stat Cards */}
            <div className="hidden lg:flex flex-col gap-6">
              <Card3D>
                <div className="p-8 rounded-3xl border" style={{ background: isDark ? 'rgba(13,21,38,0.8)' : 'rgba(255,255,255,0.9)', borderColor, backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
                      <BarChart3 size={30} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest mb-1 font-outfit" style={{ color: textSecondary }}>{t.output}</div>
                      <div className="text-5xl font-black font-outfit">4,200 <span className="text-lg font-bold" style={{ color: textSecondary }}>Tons</span></div>
                    </div>
                  </div>
                </div>
              </Card3D>

              <Card3D>
                <div className="p-8 rounded-3xl border" style={{ background: isDark ? 'rgba(13,21,38,0.8)' : 'rgba(255,255,255,0.9)', borderColor, backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-teal-500 to-teal-700">
                      <Truck size={30} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest mb-1 font-outfit" style={{ color: textSecondary }}>{t.fleet}</div>
                      <div className="text-5xl font-black font-outfit">98.2<span className="text-lg font-bold" style={{ color: textSecondary }}>%</span></div>
                    </div>
                  </div>
                </div>
              </Card3D>

              <Card3D>
                <div className="p-8 rounded-3xl border" style={{ background: isDark ? 'rgba(13,21,38,0.8)' : 'rgba(255,255,255,0.9)', borderColor, backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-700">
                      <Shield size={30} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest mb-1 font-outfit" style={{ color: textSecondary }}>Safety Score</div>
                      <div className="text-5xl font-black font-outfit flex items-center gap-3">
                        4.9 <Star size={24} className="text-orange-400 fill-orange-400" />
                      </div>
                    </div>
                  </div>
                </div>
              </Card3D>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PRODUCTS ─── */}
      <section id="products" className="py-28">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-20">
            <div className="text-sm font-bold uppercase tracking-widest mb-4 font-outfit" style={{ color: '#F97316' }}>Core Catalog</div>
            <h2 className="text-4xl md:text-6xl font-black font-outfit mb-6">{t.catTitle}</h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: textSecondary }}>{t.catSub}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            {[
              { name: 'CPJ 35', badge: 'Best Seller', badgeColor: '#0F766E', strength: '35 MPa', curing: '28 Days', grade: 'Eco+', desc: 'Ideal for masonry & finishing works.' },
              { name: 'CPJ 45', badge: 'Heavy Duty', badgeColor: '#EA580C', strength: '45 MPa', curing: 'Rapid', grade: 'High', desc: 'Engineered for high-strength infrastructure.' },
            ].map((product, i) => (
              <Card3D key={i}>
                <div className="rounded-3xl overflow-hidden border transition-all" style={{ background: bgSurface, borderColor, boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.4)' : '0 10px 40px rgba(0,0,0,0.06)' }}>
                  <div className="h-[320px] relative overflow-hidden" style={{ background: bgElevated }}>
                    <img src={i === 0 ? '/cpj45_3d.png' : '/construction_3d.png'} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                    <div className="absolute top-6 left-6 px-4 py-2 text-white text-xs font-bold rounded-full uppercase tracking-widest font-outfit" style={{ background: product.badgeColor }}>
                      {product.badge}
                    </div>
                  </div>
                  <div className="p-10">
                    <h3 className="text-3xl font-black font-outfit mb-3">{product.name} Cement</h3>
                    <p className="text-base mb-8" style={{ color: textSecondary }}>{product.desc}</p>
                    <div className="flex gap-4 mb-8">
                      {[{ val: product.strength, label: 'Strength' }, { val: product.curing, label: 'Curing' }, { val: product.grade, label: 'Grade' }].map((stat, j) => (
                        <div key={j} className="flex-1 py-4 px-3 rounded-2xl text-center border" style={{ background: bgElevated, borderColor }}>
                          <div className="text-lg font-bold font-outfit" style={{ color: i === 1 ? '#EA580C' : textPrimary }}>{stat.val}</div>
                          <div className="text-xs font-bold uppercase tracking-widest mt-1 font-outfit" style={{ color: textSecondary }}>{stat.label}</div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full py-4 rounded-2xl text-base font-bold border flex items-center justify-center gap-2 transition-all hover:scale-[1.02]" style={{ borderColor, color: textPrimary }}>
                      Technical Specs <Download size={18} />
                    </button>
                  </div>
                </div>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SAFETY ─── */}
      <section id="safety" className="py-20">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <Card3D className="w-full">
            <div className="rounded-3xl overflow-hidden flex flex-col lg:flex-row" style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
              <div className="bg-gradient-to-br from-orange-300 to-orange-400 p-16 lg:w-1/3 flex flex-col items-center justify-center text-center">
                <AlertTriangle size={64} strokeWidth={2} className="text-orange-900 mb-8" />
                <h2 className="text-4xl font-black text-orange-950 font-outfit mb-3">{t.safety}</h2>
                <div className="text-xs font-black text-orange-800 uppercase tracking-[0.2em] font-outfit">{t.safetyProto}</div>
              </div>
              <div className="p-16 lg:w-2/3 flex items-center" style={{ background: 'linear-gradient(135deg, #EA580C, #DC2626)' }}>
                <div className="grid sm:grid-cols-3 gap-10 w-full">
                  {[
                    { icon: Shield, title: t.ppe, desc: t.ppeDesc },
                    { icon: Clock, title: t.speed, desc: t.speedDesc },
                    { icon: AlertTriangle, title: t.hazard, desc: t.hazardDesc },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-5">
                      <div className="mt-1 bg-white/20 p-3 rounded-xl text-white flex-shrink-0"><item.icon size={20} /></div>
                      <div>
                        <h4 className="font-bold text-white text-base mb-2 font-outfit">{item.title}</h4>
                        <p className="text-sm text-orange-100 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card3D>
        </div>
      </section>

      {/* ─── SCHEDULE ─── */}
      <section id="schedule" className="py-28">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <h2 className="text-3xl md:text-5xl font-black font-outfit mb-16">{t.schedule}</h2>
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-6">
              {[
                { day: language === 'ar' ? 'الإثنين - الجمعة' : language === 'fr' ? 'Lun - Ven' : 'Mon - Fri', sub: 'Production & Dispatch', time: '06:00 - 22:00', open: true },
                { day: language === 'ar' ? 'السبت' : language === 'fr' ? 'Samedi' : 'Saturday', sub: language === 'fr' ? 'Opérations Réduites' : 'Reduced Operations', time: '08:00 - 18:00', open: true },
                { day: language === 'ar' ? 'الأحد' : language === 'fr' ? 'Dimanche' : 'Sunday', sub: 'Maintenance', time: language === 'fr' ? 'Fermé' : 'Closed', open: false },
              ].map((row, i) => (
                <Card3D key={i} className="w-full">
                  <div className="p-6 rounded-2xl flex items-center justify-between relative overflow-hidden border" style={{ background: bgSurface, borderColor }}>
                    <div className="absolute left-0 top-0 bottom-0 w-2" style={{ background: row.open ? '#22C55E' : '#EF4444' }} />
                    <div className="pl-4">
                      <h4 className="font-bold text-lg font-outfit">{row.day}</h4>
                      <p className="text-sm" style={{ color: textSecondary }}>{row.sub}</p>
                    </div>
                    <div className="px-4 py-2 rounded-xl text-sm font-bold font-outfit" style={{ background: row.open ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: row.open ? '#15803D' : '#B91C1C' }}>
                      {row.time}
                    </div>
                  </div>
                </Card3D>
              ))}
              <div className="mt-8 p-6 rounded-2xl flex items-center gap-5 border" style={{ background: isDark ? 'rgba(249,115,22,0.08)' : 'rgba(249,115,22,0.05)', borderColor: 'rgba(249,115,22,0.2)' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
                  <Info size={22} className="text-white" />
                </div>
                <p className="text-base leading-relaxed">
                  {t.waitTime}<strong className="font-bold">{t.waitVal}</strong>{t.waitCap}
                </p>
              </div>
            </div>

            <Card3D>
              <div className="relative rounded-3xl overflow-hidden h-[500px] border-4" style={{ borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF', boxShadow: '0 30px 80px rgba(0,0,0,0.3)' }}>
                <img src="/control_room_3d.png" alt="Control Room" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.2)' }} />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-8 rounded-3xl w-80 text-center border" style={{ background: isDark ? 'rgba(7,12,24,0.9)' : 'rgba(255,255,255,0.95)', borderColor, backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                  <Eye size={28} className="text-orange-500 mx-auto mb-4" />
                  <h5 className="font-bold text-lg mb-3 font-outfit">{t.liveView}</h5>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>{t.liveDesc}</p>
                </div>
              </div>
            </Card3D>
          </div>
        </div>
      </section>

      {/* ─── GPS / LOCATION ─── */}
      <section id="location" className="py-28" style={{ background: isDark ? '#070C18' : '#0F172A' }}>
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white font-outfit mb-4">{t.gateway}</h2>
            <p className="text-slate-400 text-lg">{t.gatewayDesc}</p>
          </div>

          <Card3D className="w-full">
            <div className="relative rounded-3xl overflow-hidden h-[550px] border border-white/10" style={{ background: isDark ? '#0D1526' : '#1E293B' }}>
              {/* Animated grid background */}
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
              {/* GPS Pin Animation */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full border-2 border-orange-500/30 animate-ping absolute -inset-8 opacity-20" />
                  <div className="w-24 h-24 rounded-full border-2 border-orange-500/50 animate-pulse absolute -inset-4" />
                  <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)', boxShadow: '0 0 40px rgba(249,115,22,0.5)' }}>
                    <MapPin size={28} className="text-white" />
                  </div>
                </div>
              </div>

              {/* Info Card */}
              <div className="absolute top-10 left-10 p-10 rounded-3xl w-96" style={{ background: isDark ? 'rgba(13,21,38,0.95)' : 'rgba(241,245,249,0.98)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', border: `1px solid ${borderColor}` }}>
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 rounded-xl" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
                    <MapPin size={24} className="text-white" />
                  </div>
                  <h4 className="font-bold text-xl font-outfit" style={{ color: isDark ? '#F0F4FF' : '#0F172A' }}>CIMAT Atlas Hub</h4>
                </div>
                <p className="text-base mb-10 leading-relaxed" style={{ color: isDark ? '#94A3B8' : '#475569' }}>
                  Route P3218, Zone Industrielle, El Ksiba, Béni Mellal-Khénifra
                </p>
                <div className="text-xs font-bold uppercase tracking-widest mb-2 font-outfit" style={{ color: textSecondary }}>GPS Coordinates</div>
                <div className="text-base font-bold font-mono tracking-wide" style={{ color: isDark ? '#F0F4FF' : '#0F172A' }}>
                  32.5791° N, 6.0234° W
                </div>
              </div>

              <div className="absolute bottom-10 right-10">
                <button className="px-8 py-4 font-bold text-base rounded-2xl flex items-center gap-3 transition-all hover:scale-105" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)', color: 'white', boxShadow: '0 8px 30px rgba(249,115,22,0.4)' }}>
                  <Navigation size={20} /> {t.directions}
                </button>
              </div>
            </div>
          </Card3D>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="py-12 border-t" style={{ background: isDark ? '#050A14' : '#020617', borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
              <span className="text-white font-black text-sm font-outfit">C</span>
            </div>
            <span className="font-outfit font-black text-xl text-white">CIMAT <span className="font-medium text-slate-400">Atlas</span></span>
          </div>
          <div className="flex flex-wrap gap-8 text-sm text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Standards</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-xs text-slate-500">© 2026 CIMAT Atlas. All rights reserved.</p>
        </div>
      </footer>

      {/* AI Chatbot */}
      <AIChatbot isDark={isDark} lang={language} />
    </div>
  );
}
