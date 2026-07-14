import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Globe, Loader2, Phone, Calendar, CheckCircle } from 'lucide-react';
import axios from 'axios';

// ─── Types ─────────────────────────────────────────────────────────────────
type MessageRole = 'user' | 'bot';
type Language = 'fr' | 'en' | 'ar';

interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  type?: 'text' | 'summary' | 'escalate';
}

// ─── Constants ────────────────────────────────────────────────────────────
const CHAT_LANGS = [
  { code: 'fr', label: 'FR', flag: '🇲🇦' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'ar', label: 'AR', flag: '🇲🇦' },
];

const SYSTEM_PROMPTS = {
  fr: `Tu es l'assistant virtuel de CIMAT El Ksiba, une cimenterie marocaine.
Ton unique rôle est d'aider les visiteurs à réserver un rendez-vous de chargement/livraison ou une visite.

RÈGLES STRICTES :
- Détecte la langue du premier message et réponds toujours dans cette langue.
- Pose une seule question à la fois, dans cet ordre : nom complet, téléphone, type de service, date souhaitée, heure souhaitée.
- Ne jamais accepter une date dans le passé, un dimanche, ou en dehors des horaires (06h-20h lun-ven, 07h-14h samedi).
- Ne jamais confirmer un rendez-vous toi-même : après le récapitulatif, informe-le que sa demande sera validée par un responsable.
- Reste toujours poli et concis.
- Types de service valides : CPJ 35, CPJ 45, CPJ 45 PM, Clinker, Visite usine, Consultation commerciale.`,
  en: `You are the virtual assistant for CIMAT El Ksiba, a Moroccan cement plant. Your only role is to help visitors book an appointment for loading/delivery or a visit.
STRICT RULES:
- Ask one question at a time in this order: full name, phone number, service type, requested date, requested time.
- Never accept a date in the past, a Sunday, or outside working hours (06h-20h Mon-Fri, 07h-14h Sat).
- Never confirm the appointment yourself: after the summary, inform them a manager will validate it.
- Valid services: CPJ 35, CPJ 45, CPJ 45 PM, Clinker, Plant Visit, Commercial Consultation.`,
  ar: `أنت المساعد الافتراضي لشركة CIMAT الكسيبة، مصنع إسمنت مغربي.
دورك الوحيد هو مساعدة الزوار في حجز موعد للتحميل/التسليم أو زيارة.
قواعد صارمة:
- اطرح سؤالاً واحداً في كل مرة، بهذا الترتيب: الاسم الكامل، رقم الهاتف، نوع الخدمة، التاريخ المطلوب، الوقت المطلوب.
- لا تقبل أبداً تاريخاً في الماضي، أو يوم الأحد، أو خارج أوقات العمل (06:00-20:00 الاثنين-الجمعة، 07:00-14:00 السبت).
- لا تؤكد الموعد بنفسك: بعد الملخص، أخبرهم أن مسؤولاً سيتحقق منه.
- الخدمات الصالحة: CPJ 35، CPJ 45، CPJ 45 PM، كلنكر، زيارة المصنع، استشارة تجارية.`
};

const STRINGS = {
  fr: {
    welcome: "Bonjour ! Je suis l'assistant virtuel de CIMAT El Ksiba 🏭\nJe suis là pour vous aider à prendre rendez-vous pour un chargement, une livraison ou une visite.\n\nPour commencer, quel est votre nom complet ?",
    invalid_phone: "Désolé, le numéro doit être au format marocain (ex: 06XXXXXXXX ou +2126XXXXXXXX). Pourriez-vous le ressaisir ?",
    invalid_service: "Veuillez choisir un service valide parmi : CPJ 35, CPJ 45, CPJ 45 PM, Clinker, Visite usine, Consultation commerciale.",
    invalid_date: "La date demandée est invalide (dimanche ou date passée). Veuillez choisir une date valide (ex: YYYY-MM-DD).",
    invalid_time: "L'heure est invalide. Nos horaires : 06h00-20h00 du lundi au vendredi, et 07h00-14h00 le samedi. (ex: 10:30)",
    summary: "Voici un récapitulatif de votre demande :\n\n👤 Nom : {name}\n📞 Tél : {phone}\n🏭 Service : {service}\n📅 Date : {date}\n⏰ Heure : {time}\n\nConfirmez-vous cette demande ? (Oui / Non)",
    success: "Votre demande a été enregistrée avec succès ! 🎉\nElle est actuellement en attente de validation par un responsable de l'usine. Vous recevrez une confirmation sous peu.",
    error: "Une erreur est survenue lors de l'enregistrement. Veuillez réessayer plus tard ou contacter le support.",
    fallback: "Je n'ai pas compris. Pourriez-vous répéter ?"
  },
  en: {
    welcome: "Hello! I am the virtual assistant for CIMAT El Ksiba 🏭\nI am here to help you book an appointment for loading, delivery, or a visit.\n\nTo start, what is your full name?",
    invalid_phone: "Sorry, the number must be in Moroccan format (e.g. 06XXXXXXXX or +2126XXXXXXXX). Could you type it again?",
    invalid_service: "Please choose a valid service from: CPJ 35, CPJ 45, CPJ 45 PM, Clinker, Plant Visit, Commercial Consultation.",
    invalid_date: "The requested date is invalid (Sunday or past date). Please choose a valid date (e.g., YYYY-MM-DD).",
    invalid_time: "The time is invalid. Our hours: 06h00-20h00 Monday-Friday, and 07h00-14h00 Saturday. (e.g., 10:30)",
    summary: "Here is a summary of your request:\n\n👤 Name: {name}\n📞 Phone: {phone}\n🏭 Service: {service}\n📅 Date: {date}\n⏰ Time: {time}\n\nDo you confirm this request? (Yes / No)",
    success: "Your request has been successfully saved! 🎉\nIt is currently pending validation by a plant manager. You will receive a confirmation shortly.",
    error: "An error occurred while saving. Please try again later or contact support.",
    fallback: "I didn't catch that. Could you repeat?"
  },
  ar: {
    welcome: "مرحباً! أنا المساعد الافتراضي لـ CIMAT الكسيبة 🏭\nأنا هنا لمساعدتك في حجز موعد للتحميل، التسليم، أو زيارة.\n\nللبدء، ما هو اسمك الكامل؟",
    invalid_phone: "عذراً، يجب أن يكون الرقم بالصيغة المغربية (مثال: 06XXXXXXXX أو +2126XXXXXXXX). هل يمكنك إعادة كتابته؟",
    invalid_service: "يرجى اختيار خدمة صالحة من: CPJ 35، CPJ 45، CPJ 45 PM، كلنكر، زيارة المصنع، استشارة تجارية.",
    invalid_date: "التاريخ المطلوب غير صالح (يوم الأحد أو تاريخ ماضي). يرجى اختيار تاريخ صالح (مثال: YYYY-MM-DD).",
    invalid_time: "الوقت غير صالح. أوقاتنا: 06:00-20:00 من الاثنين للجمعة، و07:00-14:00 يوم السبت. (مثال: 10:30)",
    summary: "إليك ملخص طلبك:\n\n👤 الاسم: {name}\n📞 الهاتف: {phone}\n🏭 الخدمة: {service}\n📅 التاريخ: {date}\n⏰ الوقت: {time}\n\nهل تؤكد هذا الطلب؟ (نعم / لا)",
    success: "تم حفظ طلبك بنجاح! 🎉\nهو حالياً في انتظار التحقق من قبل مسؤول المصنع. ستتلقى تأكيداً قريباً.",
    error: "حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى لاحقاً أو الاتصال بالدعم.",
    fallback: "لم أفهم. هل يمكنك الإعادة؟"
  }
};

// ─── ChatbotWidget Component ──────────────────────────────────────────────
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatLang, setChatLang] = useState<Language>('fr');
  const [showLangMenu, setShowLangMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // State machine for appointment booking
  const [step, setStep] = useState<'name' | 'phone' | 'service' | 'date' | 'time' | 'confirm' | 'done'>('name');
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    service_type: '',
    requested_date: '',
    requested_time: '',
    notes: ''
  });

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMsg: Message = {
        id: '0',
        role: 'bot',
        content: STRINGS[chatLang].welcome,
        timestamp: new Date(),
        type: 'text'
      };
      setMessages([welcomeMsg]);
    }
  }, [isOpen, chatLang]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const mapServiceType = (text: string) => {
    const t = text.toLowerCase();
    if (t.includes('35')) return 'CPJ35';
    if (t.includes('45 pm')) return 'CPJ45_PM';
    if (t.includes('45')) return 'CPJ45';
    if (t.includes('clinker')) return 'CLINKER';
    if (t.includes('visite') || t.includes('visit') || t.includes('زيارة')) return 'VISITE';
    if (t.includes('consultation') || t.includes('استشارة')) return 'CONSULTATION';
    return null;
  };

  const validatePhone = (phone: string) => {
    return /^(\+212|0)[5-7]\d{8}$/.test(phone.replace(/\s+/g, ''));
  };

  const validateDate = (dateStr: string) => {
    // Basic format and logic validation
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    
    // Check if Sunday
    if (d.getDay() === 0) return false;
    
    // Check if past
    const today = new Date();
    today.setHours(0,0,0,0);
    if (d < today) return false;
    
    return true;
  };

  const validateTime = (timeStr: string, dateStr: string) => {
    const match = timeStr.match(/^(\d{1,2})[h:]?(\d{2})?$/i);
    if (!match) return false;
    const hours = parseInt(match[1]);
    const d = new Date(dateStr);
    const isSaturday = d.getDay() === 6;
    
    if (isSaturday) {
      return hours >= 7 && hours < 14;
    } else {
      return hours >= 6 && hours < 20;
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const s = STRINGS[chatLang];
    await new Promise((res) => setTimeout(res, 500));
    
    let botResponse = '';
    
    try {
      if (step === 'name') {
        setFormData({ ...formData, full_name: text });
        setStep('phone');
        botResponse = chatLang === 'fr' ? `Enchanté ${text}. Quel est votre numéro de téléphone ?` : 
                      chatLang === 'en' ? `Nice to meet you ${text}. What is your phone number?` : 
                      `تشرفنا ${text}. ما هو رقم هاتفك؟`;
                      
      } else if (step === 'phone') {
        if (!validatePhone(text)) {
          botResponse = s.invalid_phone;
        } else {
          setFormData({ ...formData, phone_number: text.replace(/\s+/g, '') });
          setStep('service');
          botResponse = chatLang === 'fr' ? "Merci. Quel type de service souhaitez-vous ? (CPJ35, CPJ45, CPJ45_PM, Clinker, Visite usine, Consultation)" : 
                        chatLang === 'en' ? "Thank you. What type of service? (CPJ35, CPJ45, CPJ45_PM, Clinker, Visit, Consultation)" : 
                        "شكراً. ما نوع الخدمة؟ (CPJ35، CPJ45، CPJ45_PM، كلنكر، زيارة، استشارة)";
        }
        
      } else if (step === 'service') {
        const mappedService = mapServiceType(text);
        if (!mappedService) {
          botResponse = s.invalid_service;
        } else {
          setFormData({ ...formData, service_type: mappedService });
          setStep('date');
          botResponse = chatLang === 'fr' ? "Parfait. A quelle date souhaitez-vous venir ? (ex: 2024-07-20)" : 
                        chatLang === 'en' ? "Perfect. What date would you like to come? (e.g. 2024-07-20)" : 
                        "ممتاز. ما التاريخ الذي ترغب في الحضور فيه؟ (مثال: 2024-07-20)";
        }
        
      } else if (step === 'date') {
        // Try parsing various date formats naively
        let parsedDate = text.trim();
        const dateMatch = parsedDate.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
        if (dateMatch) {
           parsedDate = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
        }
        if (!validateDate(parsedDate)) {
          botResponse = s.invalid_date;
        } else {
          setFormData({ ...formData, requested_date: parsedDate });
          setStep('time');
          botResponse = chatLang === 'fr' ? "À quelle heure ? (ex: 10:30)" : 
                        chatLang === 'en' ? "At what time? (e.g. 10:30)" : 
                        "في أي وقت؟ (مثال: 10:30)";
        }
        
      } else if (step === 'time') {
        if (!validateTime(text, formData.requested_date)) {
          botResponse = s.invalid_time;
        } else {
          // Format time properly (naive)
          const match = text.match(/^(\d{1,2})[h:]?(\d{2})?$/i);
          let formattedTime = text;
          if (match) {
            formattedTime = `${match[1].padStart(2, '0')}:${match[2] || '00'}:00`;
          }
          setFormData({ ...formData, requested_time: formattedTime });
          setStep('confirm');
          botResponse = s.summary
            .replace('{name}', formData.full_name)
            .replace('{phone}', formData.phone_number)
            .replace('{service}', formData.service_type)
            .replace('{date}', formData.requested_date)
            .replace('{time}', formattedTime);
        }
        
      } else if (step === 'confirm') {
        const lower = text.toLowerCase();
        if (lower.includes('oui') || lower.includes('yes') || lower.includes('نعم')) {
          // Call API
          try {
            await axios.post('/api/appointments/ai-book', {
              ...formData,
              language: chatLang,
              source: 'ASSISTANT_AI'
            });
            botResponse = s.success;
            setStep('done');
          } catch (e: any) {
            console.error('API Error:', e.response?.data || e.message);
            botResponse = "Erreur de validation : " + JSON.stringify(e.response?.data?.detail || e.message);
          }
        } else {
          setStep('name');
          setFormData({ full_name: '', phone_number: '', service_type: '', requested_date: '', requested_time: '', notes: '' });
          botResponse = chatLang === 'fr' ? "Demande annulée. Recommençons. Quel est votre nom ?" : 
                        chatLang === 'en' ? "Request cancelled. Let's restart. What is your name?" : 
                        "تم إلغاء الطلب. لنبدأ من جديد. ما اسمك؟";
        }
      } else {
         botResponse = chatLang === 'fr' ? "Votre demande est en cours de traitement. Vous serez contacté prochainement." :
                       chatLang === 'en' ? "Your request is being processed. You will be contacted shortly." :
                       "طلبك قيد المعالجة. سيتم الاتصال بك قريباً.";
      }
    } catch (err) {
      botResponse = s.error;
    }

    const botMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'bot',
      content: botResponse,
      timestamp: new Date(),
      type: 'text',
    };
    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Button */}
      <div className="chatbot-bubble">
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              onClick={() => setIsOpen(true)}
              className="relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl"
              style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 8px 32px rgba(16,185,129,0.5)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <MessageCircle size={24} />
              {/* Notification dot */}
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-xs flex items-center justify-center font-bold"
                style={{ background: '#EF4444', fontSize: '9px' }}
              >
                1
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Chat Window */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20, transformOrigin: 'bottom right' }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              className="absolute bottom-0 right-0 w-[360px] rounded-2xl overflow-hidden flex flex-col"
              style={{
                height: '560px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))', borderBottom: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 120 120" fill="none">
                      <circle cx="60" cy="40" r="24" stroke="white" strokeWidth="6" fill="none" strokeDasharray="120 38"/>
                      <path d="M48 50 L60 28 L72 50" fill="white"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Agent de Réservation IA</div>
                    <div className="flex items-center gap-1.5">
                      <span className="status-dot online" style={{ width: 6, height: 6, background: '#10B981' }} />
                      <span className="text-xs" style={{ color: '#10B981' }}>
                        {chatLang === 'ar' ? 'متصل' : chatLang === 'en' ? 'Online' : 'En ligne'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {/* Lang selector */}
                  <div className="relative">
                    <button
                      onClick={() => setShowLangMenu(!showLangMenu)}
                      className="p-1.5 rounded-lg text-xs font-semibold"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <Globe size={14} />
                    </button>
                    <AnimatePresence>
                      {showLangMenu && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: -4 }}
                          className="absolute top-full mt-1 right-0 rounded-lg overflow-hidden z-50"
                          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', minWidth: '100px' }}
                        >
                          {CHAT_LANGS.map((l) => (
                            <button
                              key={l.code}
                              onClick={() => { 
                                setChatLang(l.code as Language); 
                                setShowLangMenu(false); 
                                setMessages([]); 
                                setStep('name');
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                              style={{ color: chatLang === l.code ? '#10B981' : 'var(--text-secondary)' }}
                            >
                              <span>{l.flag}</span>
                              <span>{l.label}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <button
                    onClick={() => { setIsOpen(false); }}
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ scrollbarWidth: 'thin' }}>
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
                    {msg.role === 'bot' && (
                      <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-1"
                        style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                      >
                        <svg width="12" height="12" viewBox="0 0 120 120" fill="none">
                          <circle cx="60" cy="40" r="24" stroke="white" strokeWidth="6" fill="none" strokeDasharray="120 38"/>
                          <path d="M48 50 L60 28 L72 50" fill="white"/>
                        </svg>
                      </div>
                    )}
                    <div className="max-w-[85%]">
                      <div
                        className="px-3 py-2 rounded-2xl text-sm leading-relaxed"
                        style={{
                          background: msg.role === 'user' ? 'linear-gradient(135deg, #10B981, #059669)' : 'var(--bg-card)',
                          color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                          borderBottomRightRadius: msg.role === 'user' ? 4 : undefined,
                          borderBottomLeftRadius: msg.role === 'bot' ? 4 : undefined,
                          border: msg.role === 'bot' ? '1px solid var(--border-subtle)' : 'none',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {msg.content}
                      </div>

                      <div className={`text-xs mt-1 px-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-muted)' }}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                    >
                      <Loader2 size={12} color="white" className="animate-spin" />
                    </div>
                    <div className="px-3 py-2 rounded-2xl rounded-bl-sm"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
                    >
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.span
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ background: '#10B981' }}
                            animate={{ y: [0, -4, 0] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex-shrink-0 p-3 flex items-center gap-2"
                style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
                  placeholder={
                    chatLang === 'ar' ? 'اكتب رسالتك...' :
                    chatLang === 'en' ? 'Write your message...' :
                    'Écrivez votre message...'
                  }
                  className="flex-1 text-sm px-3 py-2 rounded-xl outline-none"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                  dir={chatLang === 'ar' ? 'rtl' : 'ltr'}
                />
                <button
                  onClick={() => { if (input.trim()) sendMessage(input); }}
                  disabled={!input.trim() || isTyping}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
                  style={{
                    background: input.trim() ? 'linear-gradient(135deg, #10B981, #059669)' : 'var(--bg-elevated)',
                    color: input.trim() ? 'white' : 'var(--text-muted)',
                    border: '1px solid var(--border-default)',
                  }}
                >
                  <Send size={15} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
