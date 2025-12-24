import React from 'react';
import { User } from '../types';

interface Props {
  menuAberto: boolean;
  toggleMenu: () => void;
  telaAtual: string;
  onNavigate: (t: string) => void;
  user: User;
  unreadCount: number;
  permissoes: { leads: boolean; atendimentos: boolean };
  onLogout: () => void;
}

export default function Sidebar({ menuAberto, toggleMenu, telaAtual, onNavigate, user, unreadCount, permissoes, onLogout }: Props) {
  const baseBtn = "w-full flex items-center px-3 py-3 rounded-lg transition-all group ";
  const activeBtn = "bg-purple-600 text-white shadow-lg shadow-purple-900/50";
  const inactiveBtn = "text-purple-200/60 hover:bg-purple-900/20 hover:text-purple-100";
  const disabledBtn = "bg-purple-900/10 text-purple-200/40 cursor-not-allowed";

  return (
    <aside className={`${menuAberto ? 'w-72' : 'w-20'} bg-[#1a0b2e] text-white transition-all duration-300 flex flex-col shadow-xl z-20 flex-shrink-0 border-r border-purple-900/20`}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-purple-900/30 bg-[#130722]">
        {menuAberto && (
          <div className="flex items-center space-x-2 animate-fade-in">
             <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center flex-shrink-0 shadow-purple-500/20 shadow-lg">
               <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path></svg>
             </div>
             <span className="font-bold text-lg tracking-tight text-white">Radar<span className="text-purple-400">IA</span></span>
          </div>
        )}
        <button onClick={toggleMenu} className={`p-2 rounded-lg hover:bg-purple-900/30 text-purple-200/70 hover:text-white transition ${!menuAberto ? 'mx-auto' : ''}`}>
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      </div>
      
      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
         <button onClick={() => onNavigate('dashboard')} className={baseBtn + (telaAtual === 'dashboard' ? activeBtn : inactiveBtn)}>
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
            {menuAberto && <span className="ml-3 text-sm font-medium whitespace-nowrap">Dashboard</span>}
         </button>
         
         <button onClick={() => permissoes.atendimentos && onNavigate('conversas')} className={baseBtn + (permissoes.atendimentos ? (telaAtual === 'conversas' ? activeBtn : inactiveBtn) : disabledBtn)}>
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            {menuAberto && <span className="ml-3 text-sm font-medium whitespace-nowrap">Atendimentos</span>}
            {menuAberto && unreadCount > 0 && <span className="ml-auto bg-green-500 text-white py-0.5 px-2 rounded-full text-xs font-bold shadow-sm">{unreadCount}</span>}
         </button>

         <button onClick={() => permissoes.leads && onNavigate('leads')} className={baseBtn + (permissoes.leads ? (telaAtual === 'leads' ? activeBtn : inactiveBtn) : disabledBtn)}>
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            {menuAberto && <span className="ml-3 text-sm font-medium whitespace-nowrap">Leads</span>}
         </button>

         <button onClick={() => onNavigate('relatorios')} className={baseBtn + (telaAtual === 'relatorios' ? activeBtn : inactiveBtn)}>
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
            {menuAberto && <span className="ml-3 text-sm font-medium whitespace-nowrap">Relatórios</span>}
         </button>

         <button onClick={() => onNavigate('treinamento')} className={baseBtn + (telaAtual === 'treinamento' ? activeBtn : inactiveBtn)}>
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
            {menuAberto && <span className="ml-3 text-sm font-medium whitespace-nowrap">Estúdio de Teste</span>}
         </button>
      </nav>
      
      <div className="p-4 border-t border-purple-900/30 bg-[#130722]">
        {menuAberto && (
          <div className="flex items-center space-x-3 mb-4 animate-fade-in">
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-fuchsia-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">{user.nome.charAt(0).toUpperCase()}</div>
             <div><p className="text-sm font-semibold text-white">{user.nome}</p><p className="text-xs text-purple-300/60 truncate">{user.email}</p></div>
          </div>
        )}
        <button onClick={onLogout} className="w-full flex items-center justify-center px-4 py-2 bg-purple-900/50 hover:bg-red-900/50 text-purple-200 hover:text-red-200 rounded-lg transition group">
           <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
           {menuAberto && <span className="ml-2 text-sm font-medium">Sair</span>}
        </button>
      </div>
    </aside>
  );
}