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
2525|  }
2526|  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
|  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
2527|  :root {
2528|    --color-primary: #F97316;
11:55:39 [vite] hmr update /src/pages/admin/UsersPage.tsx, /src/index.css
[vite:css] @import must precede all other statements (besides @charset or empty @layer)
2524|    }
2525|  }
2526|  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
|  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
2527|  :root {
2528|    --color-primary: #F97316;
11:56:18 [vite] hmr update /@fs/C:\Users\HP\Documents\Cimat\frontend\src\components\layout\DashboardLayout.tsx, /src/index.css
[vite:css] @import must precede all other statements (besides @charset or empty @layer)
2524|    }
2525|  }
2526|  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
|  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
2527|  :root {
2528|    --color-primary: #F97316;
12:02:32 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
[vite:css] @import must precede all other statements (besides @charset or empty @layer)
2771|    }
2772|  }
2773|  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
|  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
2774|  :root {
2775|    --color-primary: #F97316;
12:02:44 [vite] hmr update /src/App.tsx, /src/index.css, /src/pages/public/LandingPage.tsx
[vite:css] @import must precede all other statements (besides @charset or empty @layer)
2771|    }
2772|  }
2773|  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap');
|  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
2774|  :root {
2775|    --color-primary: #F97316;
12:04:43 [vite] hmr update /src/index.css
12:04:43 [vite] hmr update /src/index.css
12:16:11 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:22:59 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:29:16 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:29:16 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:29:35 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:35:56 [vite] hmr update /src/index.css
12:35:56 [vite] hmr update /src/index.css
12:36:21 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:36:44 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:36:56 [vite] ✨ new dependencies optimized: @react-three/fiber, three
12:36:56 [vite] ✨ optimized dependencies changed. reloading
12:37:15 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:37:16 [vite] Internal server error: C:\Users\HP\Documents\Cimat\frontend\src\pages\public\LandingPage.tsx: Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX fragment <>...</>? (967:18)

965 |                       </div>
966 |                     </div>
> 967 |                   </div>
|                   ^
968 |                 </div>
969 |               </Card3D>
970 |             </div>
Plugin: vite:react-babel
File: C:/Users/HP/Documents/Cimat/frontend/src/pages/public/LandingPage.tsx:967:18
965|                        </div>
966|                      </div>
967|                    </div>
|                    ^
968|                  </div>
969|                </Card3D>
at constructor (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:365:19)
at TypeScriptParserMixin.raise (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6616:19)
at TypeScriptParserMixin.jsxParseElementAt (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4754:18)
at TypeScriptParserMixin.jsxParseElement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4761:17)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4771:19)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10921:23)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:39
at TypeScriptParserMixin.tryParse (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6924:20)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12443:12)
at TypeScriptParserMixin.parseMaybeAssignAllowIn (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:17)
at TypeScriptParserMixin.parseMaybeAssignAllowInOrVoidPattern (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12510:17)
at TypeScriptParserMixin.parseParenAndDistinguishExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11692:28)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11348:23)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4776:20)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10921:23)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9803:20)
at TypeScriptParserMixin.parseExpressionBase (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10801:23)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10797:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12438:16)
at TypeScriptParserMixin.parseExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10797:17)
at TypeScriptParserMixin.parseReturnStatement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13159:28)
at TypeScriptParserMixin.parseStatementContent (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12815:21)
at TypeScriptParserMixin.parseStatementContent (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9525:18)
at TypeScriptParserMixin.parseStatementLike (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12784:17)
at TypeScriptParserMixin.parseStatementListItem (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12764:17)
at TypeScriptParserMixin.parseBlockOrModuleBlockBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13333:61)
at TypeScriptParserMixin.parseBlockBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13326:10)
at TypeScriptParserMixin.parseBlock (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13314:10)
at TypeScriptParserMixin.parseFunctionBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12117:24)
at TypeScriptParserMixin.parseFunctionBodyAndFinish (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12103:10)
at TypeScriptParserMixin.parseFunctionBodyAndFinish (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9189:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13462:12
at TypeScriptParserMixin.withSmartMixTopicForbiddingContext (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12420:14)
at TypeScriptParserMixin.parseFunction (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13461:10)
12:37:17 [vite] Internal server error: C:\Users\HP\Documents\Cimat\frontend\src\pages\public\LandingPage.tsx: Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX fragment <>...</>? (967:18)

965 |                       </div>
966 |                     </div>
> 967 |                   </div>
|                   ^
968 |                 </div>
969 |               </Card3D>
970 |             </div>
Plugin: vite:react-babel
File: C:/Users/HP/Documents/Cimat/frontend/src/pages/public/LandingPage.tsx:967:18
965|                        </div>
966|                      </div>
967|                    </div>
|                    ^
968|                  </div>
969|                </Card3D>
at constructor (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:365:19)
at TypeScriptParserMixin.raise (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6616:19)
at TypeScriptParserMixin.jsxParseElementAt (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4754:18)
at TypeScriptParserMixin.jsxParseElement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4761:17)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4771:19)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10921:23)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:39
at TypeScriptParserMixin.tryParse (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6924:20)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12443:12)
at TypeScriptParserMixin.parseMaybeAssignAllowIn (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:17)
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
Three.js 3D Material Flow Scene
────────────────────────────────────────────────────────── */
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12438:16)
at TypeScriptParserMixin.parseExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10797:17)
at TypeScriptParserMixin.parseReturnStatement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13159:28)
at TypeScriptParserMixin.parseStatementContent (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12815:21)
at TypeScriptParserMixin.parseStatementContent (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9525:18)
at TypeScriptParserMixin.parseStatementLike (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12784:17)
at TypeScriptParserMixin.parseStatementListItem (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12764:17)
at TypeScriptParserMixin.parseBlockOrModuleBlockBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13333:61)
at TypeScriptParserMixin.parseBlockBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13326:10)
at TypeScriptParserMixin.parseBlock (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13314:10)
at TypeScriptParserMixin.parseFunctionBody (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12117:24)
at TypeScriptParserMixin.parseFunctionBodyAndFinish (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12103:10)
at TypeScriptParserMixin.parseFunctionBodyAndFinish (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9189:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13462:12
at TypeScriptParserMixin.withSmartMixTopicForbiddingContext (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12420:14)
at TypeScriptParserMixin.parseFunction (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:13461:10)
12:37:31 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:46:15 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:46:16 [vite] Internal server error: C:\Users\HP\Documents\Cimat\frontend\src\pages\public\LandingPage.tsx: Unexpected token (800:20)

798 |                    <div className="absolute top-3 right-3 badge"
799 |                      style={{ background: 'rgba(0,0,0,0.4)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)' }}
> 800 |                    >
|                     ^
Plugin: vite:react-babel
File: C:/Users/HP/Documents/Cimat/frontend/src/pages/public/LandingPage.tsx:800:20
at constructor (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:365:19)
at TypeScriptParserMixin.raise (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6616:19)
at TypeScriptParserMixin.unexpected (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6636:16)
at TypeScriptParserMixin.jsxParseElementAt (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4728:18)
at TypeScriptParserMixin.jsxParseElement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4761:17)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4771:19)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10921:23)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:39
at TypeScriptParserMixin.tryParse (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6924:20)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12443:12)
at TypeScriptParserMixin.parseMaybeAssignAllowIn (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:17)
at TypeScriptParserMixin.parseMaybeAssignAllowInOrVoidPattern (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12510:17)
at TypeScriptParserMixin.parseParenAndDistinguishExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11692:28)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11348:23)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4776:20)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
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
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10921:23)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:39
at TypeScriptParserMixin.tryParse (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:6924:20)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9792:18)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12443:12)
at TypeScriptParserMixin.parseMaybeAssignAllowIn (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10817:17)
at TypeScriptParserMixin.parseMaybeAssignAllowInOrVoidPattern (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12510:17)
at TypeScriptParserMixin.parseParenAndDistinguishExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11692:28)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11348:23)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4776:20)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
at TypeScriptParserMixin.parseMaybeUnaryOrPrivate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10916:61)
at TypeScriptParserMixin.parseExprOpBaseRightExpr (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11003:34)
at TypeScriptParserMixin.parseExprOpRightExpr (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10998:21)
at TypeScriptParserMixin.parseExprOp (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10964:27)
at TypeScriptParserMixin.parseExprOp (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9323:18)
at TypeScriptParserMixin.parseExprOps (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10925:17)
at TypeScriptParserMixin.parseMaybeConditional (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10898:23)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10848:21)
at TypeScriptParserMixin.parseMaybeAssign (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9803:20)
at TypeScriptParserMixin.parseExpressionBase (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10801:23)
at C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10797:39
at TypeScriptParserMixin.allowInAnd (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:12443:12)
at TypeScriptParserMixin.parseExpression (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:10797:17)
at TypeScriptParserMixin.jsxParseExpressionContainer (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4644:31)
at TypeScriptParserMixin.jsxParseElementAt (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4723:36)
at TypeScriptParserMixin.jsxParseElementAt (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4710:32)
at TypeScriptParserMixin.jsxParseElement (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4761:17)
at TypeScriptParserMixin.parseExprAtom (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:4771:19)
at TypeScriptParserMixin.parseExprSubscripts (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11098:23)
at TypeScriptParserMixin.parseUpdate (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11083:21)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:11063:23)
at TypeScriptParserMixin.parseMaybeUnary (C:\Users\HP\Documents\Cimat\frontend\node_modules\@babel\parser\lib\index.js:9854:18)
12:47:09 [vite] hmr update /src/pages/public/LandingPage.tsx, /src/index.css
12:47:09 [vite] Internal server error: C:\Users\HP\Documents\Cimat\frontend\src\pages\public\LandingPage.tsx: Unexpected token (121:7)

119 | } catch {
120 | // Store locally if backend is down
> 121 | 2525|  }
|        ^
<nav className="hidden lg:flex gap-1 items-center">
{[
{ label: language === 'ar' ? 'المنتجات' : language === 'fr' ? 'Produits' : 'Products', href: '#products' },
{ label: language === 'ar' ? 'السلامة' : language === 'fr' ? 'Sécurité' : 'Safety', href: '#safety' },
{ label: language === 'ar' ? 'الجدول' : language === 'fr' ? 'Planning' : 'Schedule', href: '#schedule' },
{ label: language === 'ar' ? 'الموقع' : language === 'fr' ? 'Localisation' : 'Location', href: '#location' },
].map(item => (
<a
key={item.href}
/>
</bufferGeometry>
<pointsMaterial
color="#F2B705"
size={0.065}
sizeAttenuation={true}
transparent={true}
opacity={0.85}
blending={THREE.AdditiveBlending}
/>
</points>
</group>
);
}

function Scene3D() {
const mouse = useRef({ x: 0, y: 0 });

useEffect(() => {
const handleMove = (e: MouseEvent) => {
mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
};
window.addEventListener('mousemove', handleMove);
return () => window.removeEventListener('mousemove', handleMove);
}, []);

return (
<div className="w-full h-full" style={{ pointerEvents: 'none' }}>
<Canvas
camera={{ position: [0, 0, 4.5], fov: 60 }}
aria-hidden="true"
gl={{ antialias: true, alpha: true }}
>
<ambientLight intensity={0.4} color="#8B8680" />
<pointLight position={[-1, -0.8, 0.5]} intensity={2.5} color="#C1440E" distance={6} />
<directionalLight position={[5, 5, 2]} intensity={0.8} color="#D8D3C8" />

<Suspense fallback={null}>
<ProcessFlowParticles mouse={mouse} />
</Suspense>
</Canvas>
</div>
);
}

/* ──────────────────────────────────────────────────────────
3D Card Component
────────────────────────────────────────────────────────── */
function Card3D({ children, className = '' }: { children: React.ReactNode; className?: string }) {
const { ref, style } = use3DTilt(12);
</button>
</div>
</div>
</div>

{/* Mobile Menu */}
<AnimatePresence>
{mobileOpen && (
<motion.div
initial={{ opacity: 0, height: 0 }}
animate={{ opacity: 1, height: 'auto' }}
exit={{ opacity: 0, height: 0 }}
className="md:hidden overflow-hidden"
style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-default)' }}
>
<div className="px-4 py-3 space-y-1">
{navLinks.map((link) => (
<a
key={link.href}
</div>
)}
</div>

{/* Dark Mode Toggle */}
<button
onClick={toggleTheme}
className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
style={{
background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)',
border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)'}`,
color: isDark ? '#CBD5E1' : '#334155',
}}
onMouseEnter={e => {
(e.currentTarget as HTMLElement).style.borderColor = '#F97316';
(e.currentTarget as HTMLElement).style.background = 'rgba(249,115,22,0.1)';
}}
onMouseLeave={e => {
(e.currentTarget as HTMLElement).style.borderColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)';
(e.currentTarget as HTMLElement).style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
}}
>
{isDark
? <Sun size={17} style={{ color: '#FBBF24' }} />
: <Moon size={17} style={{ color: '#475569' }} />
}
</button>

{/* Contact CTA */}
<button
onClick={() => navigate('/auth')}
className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-105 hover:shadow-lg font-outfit"
style={{
background: 'linear-gradient(135deg, #F97316, #EA580C)',
boxShadow: '0 4px 20px rgba(249,115,22,0.35)',
}}
onMouseEnter={e => {
(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(249,115,22,0.55)';
(e.currentTarget as HTMLElement).style.transform = 'scale(1.06)';
}}
onMouseLeave={e => {
(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(249,115,22,0.35)';
(e.currentTarget as HTMLElement).style.transform = 'scale(1)';
}}
>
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
</Card3D>

<Card3D>
<div className="p-8 rounded-3xl border" style={{ background: isDark ? 'rgba(13,21,38,0.8)' : 'rgba(255,255,255,0.9)', borderColor, backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
<div className="flex items-center gap-6">
<div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-700">
<Shield size={30} className="text-white" />
</div>
<div>
<div className="text-xs font-bold uppercase tracking-widest mb-1 font-outfit" style={{ color: textSecondary }}>Safety Score</div>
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

{product.name}
</span>
</div>
</div>
</motion.div>

{/* Badge */}
{product.badge && (
<div className="absolute top-3 right-3 badge"
style={{ background: 'rgba(0,0,0,0.4)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)' }}
>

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
}}
>
{language === 'ar' ? 'حجز موعد شحن' : language === 'fr' ? 'Réserver un créneau' : 'Schedule Loading Slot'} 
<ArrowRight size={18} />
</button>
<a 
href="#products"
className="px-8 py-4 rounded-md font-bold border text-center transition-all hover:bg-white/5 duration-200 text-base"
style={{ 
borderColor: 'rgba(216, 211, 200, 0.3)', 
color: '#F5F3EF',
fontFamily: "'Space Grotesk', sans-serif"
}}
>
{language === 'ar' ? 'عرض المنتجات' : language === 'fr' ? 'Voir les produits' : 'View Products'}
</a>
</div>
</div>

{/* Right Column: Key Industrial Metrics */}
<div className="lg:col-span-5 flex flex-col gap-6 w-full max-w-md mx-auto lg:mx-0">
<div 
className="p-6 rounded-lg border backdrop-blur-md" 
style={{ 
background: 'rgba(32, 31, 29, 0.75)', 
borderColor: 'rgba(216, 211, 200, 0.15)',
boxShadow: '0 20px 40px rgba(0,0,0,0.35)'
}}
>
<div className="flex items-center gap-5">
<div className="w-12 h-12 rounded bg-[#C1440E]/20 flex items-center justify-center flex-shrink-0 text-[#C1440E]">
<BarChart3 size={24} />
</div>
<div>
<div 
className="text-xs uppercase tracking-widest mb-0.5 font-bold" 
style={{ color: '#8B8680', fontFamily: "'IBM Plex Mono', monospace" }}
>
{language === 'fr' ? 'DEBIT QUOTIDIEN' : 'DAILY OUTPUT'}
</div>
<div className="text-3xl font-bold tracking-tight text-[#F5F3EF]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
4,200 <span className="text-sm font-medium" style={{ color: '#8B8680' }}>TONS</span>
</div>
</div>
</div>
</div>

<div 
className="p-6 rounded-lg border backdrop-blur-md" 
style={{ 
background: 'rgba(32, 31, 29, 0.75)', 
borderColor: 'rgba(216, 211, 200, 0.15)',
boxShadow: '0 20px 40px rgba(0,0,0,0.35)'
}}
>
<div className="flex items-center gap-5">
<div className="w-12 h-12 rounded bg-[#F2B705]/20 flex items-center justify-center flex-shrink-0 text-[#F2B705]">
<Truck size={24} />
</div>
<div>
<div 
className="text-xs uppercase tracking-widest mb-0.5 font-bold" 
style={{ color: '#8B8680', fontFamily: "'IBM Plex Mono', monospace" }}
>
{language === 'fr' ? 'DISPONIBILITÉ FLOTTE' : 'FLEET ACTIVITY'}
</div>
<div className="text-3xl font-bold tracking-tight text-[#F5F3EF]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
98.2<span className="text-lg font-medium" style={{ color: '#8B8680' }}>%</span>
</div>
</div>
</div>
</div>

<div 
className="p-6 rounded-lg border backdrop-blur-md" 
style={{ 
background: 'rgba(32, 31, 29, 0.75)', 
borderColor: 'rgba(216, 211, 200, 0.15)',
boxShadow: '0 20px 40px rgba(0,0,0,0.35)'
}}
>
<div className="flex items-center gap-5">
<div className="w-12 h-12 rounded bg-[#0EA5E9]/20 flex items-center justify-center flex-shrink-0 text-[#0EA5E9]">
<Shield size={24} />
</div>
<div>
<div 
className="text-xs uppercase tracking-widest mb-0.5 font-bold" 
style={{ color: '#8B8680', fontFamily: "'IBM Plex Mono', monospace" }}
>
{language === 'fr' ? 'SCORE HSE SÉCURITÉ' : 'SAFETY SCORE'}
</div>
<div className="text-3xl font-bold tracking-tight text-[#F5F3EF]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
4.9 <span className="text-sm font-medium" style={{ color: '#8B8680' }}>/ 5.0</span>
</div>
</div>
</div>
</div>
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
