import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Wrench,
  MessageSquare,
  Settings,
  Search,
  Bell,
  LogOut,
  Bot,
  Truck
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const MENU = [
  { name: 'Tableau de bord',       icon: LayoutDashboard, path: '/admin',              exact: true },
  { name: 'Rendez-vous / Créneaux',icon: CalendarCheck,   path: '/admin/truck-slots',  exact: false, badge: '5' },
  { name: 'Automatisation IA',     icon: Bot,             path: '/admin/ai-automation',exact: false, badge: 'NEW' },
  { name: 'Maintenance',           icon: Wrench,          path: '/admin/maintenance',  exact: false },
  { name: 'Messages IA',           icon: MessageSquare,   path: '/admin/support-messages',exact: false },
  { name: 'Assistant IA (Docs)',   icon: MessageSquare,   path: '/admin/rag-assistant',exact: false },
  { name: 'Paramètres',            icon: Settings,        path: '/admin/users',        exact: false },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string, exact: boolean) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex font-inter">

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col fixed h-full z-20">

        {/* Logo */}
        <div
          className="h-16 flex items-center px-5 border-b border-slate-100 cursor-pointer gap-3 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/')}
        >
          {/* Mini logo mark */}
          <div className="w-8 h-8 rounded-lg bg-[#1F3B57] flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <path d="M6 20 A10 10 0 0 1 26 20" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M14.5 20 C14 15.5 16 13 15 9 C17 12 18.5 14 17.5 17.5 C18 16 19 15 18.5 12.5 C20.5 15.5 20 18 18.5 20Z" fill="#F97316"/>
            </svg>
          </div>
          <div>
            <span className="font-outfit font-black text-base tracking-tight text-slate-900">CIMAT</span>
            <span className="font-medium text-slate-400 text-sm ml-1">Atlas</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-3 pb-2 pt-1">Menu Principal</div>

          {MENU.map(item => {
            const active = isActive(item.path, item.exact ?? false);
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                  active
                    ? 'bg-[#1F3B57] text-white font-bold shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                }`}
              >
                <item.icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                <span className="text-[13px] flex-1 truncate">{item.name}</span>
                {item.badge && (
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                    item.badge === 'NEW'
                      ? 'bg-purple-500 text-white animate-pulse'
                      : active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => navigate('/auth')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all font-medium"
          >
            <LogOut size={18} />
            <span className="text-[13px]">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
          <div className="relative w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher camion, PB, transporteur..."
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-full text-[13px] text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F3B57]/20"
            />
          </div>

          <div className="flex items-center gap-4">
            {/* Live badge */}
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              Live
            </div>

            {/* Bell */}
            <button className="relative text-slate-400 hover:text-slate-600 transition-colors p-1">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-bounce"></span>
            </button>

            {/* User */}
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4">
              <div className="text-right hidden md:block">
                <div className="text-[12px] font-bold text-slate-900">Superviseur Logistique</div>
                <div className="text-[10px] font-medium text-slate-400">El Ksiba · Admin</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1F3B57] to-[#2E5C8A] text-white flex items-center justify-center font-black text-[12px]">
                SL
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6 flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
