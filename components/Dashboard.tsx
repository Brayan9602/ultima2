import React from 'react';
import { GlobalState } from '../types';
import { DASHBOARD_VERSION, WEBHOOK_URL } from '../utils';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ state, setState }: { state: GlobalState, setState: React.Dispatch<React.SetStateAction<GlobalState>> }) {
  const { stats, whatsappStatus, whatsappName, connecting, iaGlobalmentePausada, toggleProcessing } = state;
  
  const connected = whatsappStatus === 'connected';
  const displayStatus = connected ? 'ONLINE' : 'OFFLINE';
  
  // Chart Data Preparation
  const diasDaSemana = [];
  const dadosSemana = [];
  const hoje = new Date();
  for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(hoje.getDate() - i);
      const label = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      diasDaSemana.push(label);
      let count = 0;
      state.msgs.forEach(m => {
          if(m.timestamp) {
              const md = new Date(m.timestamp);
              if(md.getDate() === d.getDate() && md.getMonth() === d.getMonth()) count++;
          }
      });
      dadosSemana.push({ name: label, value: count });
  }

  const horasData = stats.volumePorHora.map((val, idx) => ({ name: `${idx}h`, value: val }));

  const toggleGlobalIA = async () => {
     if(toggleProcessing['GLOBAL']) return;
     const target = !iaGlobalmentePausada;
     setState(s => ({ ...s, toggleProcessing: { ...s.toggleProcessing, GLOBAL: { targetPaused: target, timestamp: Date.now() } } }));
     try {
         await fetch(WEBHOOK_URL, {
             method: 'POST', headers: {'Content-Type': 'application/json'},
             body: JSON.stringify({ action: target ? 'pausar_ia_total' : 'ativar_ia_total', email: state.user?.email })
         });
         // State update will happen via poll
     } catch {}
  };

  const handleConnect = async () => {
      if(connected) return;
      setState(s => ({ ...s, connecting: true }));
      try {
          const r = await fetch(WEBHOOK_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'whatsapp', email: state.user?.email }) });
          const d = await r.json();
          const qr = d.base64 || (d[0] && d[0].base64);
          if(qr) {
             const w = window.open('', '_blank');
             if(w) {
                 w.document.write(`<img src="${qr}" />`);
             }
          }
      } catch {}
      setState(s => ({ ...s, connecting: false }));
  };

  const handleDisconnect = async () => {
      if(confirm('Desconectar?')) {
          await fetch(WEBHOOK_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'deslogar', email: state.user?.email }) });
      }
  };

  return (
    <div className="h-full overflow-y-auto p-6 sm:p-8 animate-fade-in">
        <header className="mb-8 flex justify-between items-end">
            <div><h1 className="text-3xl font-bold text-gray-900 tracking-tight">Visão Geral</h1><p className="text-gray-500 mt-1">Acompanhe métricas e performance em tempo real.</p></div>
            <div className="text-right hidden sm:block"><span className="text-xs text-purple-400 bg-white border border-purple-100 px-3 py-1 rounded-full shadow-sm">Versão: {DASHBOARD_VERSION}</span></div>
        </header>

        <div className="bg-white border border-purple-100 rounded-xl shadow-sm p-6 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${connected ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'}`}>
                    {connected ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>}
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Conexão WhatsApp</h2>
                    <p className={`text-sm ${connected ? 'text-purple-600 font-bold' : 'text-red-600 font-bold'}`}>Estado atual: {displayStatus}</p>
                    {whatsappName && <span className="block text-xs text-gray-400 font-normal mt-0.5 truncate max-w-[180px]">{whatsappName}</span>}
                </div>
            </div>
            <div className="flex items-center gap-3">
                 {connected && (
                     <button onClick={toggleGlobalIA} disabled={!!toggleProcessing['GLOBAL']} className={`text-sm font-semibold px-4 py-2 rounded-lg transition border flex items-center gap-1.5 ${iaGlobalmentePausada ? 'text-white bg-green-600 hover:bg-green-700 border-green-200' : 'text-gray-600 bg-yellow-50 hover:bg-yellow-100 border-yellow-200'}`}>
                         {toggleProcessing['GLOBAL'] ? 'Processando...' : (iaGlobalmentePausada ? 'Ativar IA' : 'Pausar IA')}
                     </button>
                 )}
                 {connected ? <button onClick={handleDisconnect} className="text-red-600 hover:bg-red-50 text-sm font-semibold px-4 py-2 rounded-lg transition border border-red-200 hover:border-red-300">Desconectar</button> :
                 <button onClick={handleConnect} disabled={connecting} className="text-white text-sm font-semibold py-2 px-6 rounded-lg transition shadow-md bg-purple-600 hover:bg-purple-700">{connecting ? 'Gerando...' : 'Conectar WhatsApp'}</button>}
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8">
            {[
                { t: 'Total de Conversas', v: stats.conversasTotal, i: '👥', c: 'text-purple-600', b: 'bg-purple-50' },
                { t: 'Conversas Hoje', v: stats.conversasHoje, i: '🗓️', c: 'text-purple-600', b: 'bg-purple-50' },
                { t: 'Total Mensagens', v: stats.totalMsgs, i: '💬', c: 'text-violet-600', b: 'bg-violet-50' },
                { t: 'Taxa Automação', v: stats.taxaAutomacao + '%', i: '🤖', c: 'text-pink-600', b: 'bg-pink-50' },
                { t: 'Tempo Economizado', v: stats.tempoEconomizado, i: '⏳', c: 'text-indigo-600', b: 'bg-indigo-50' },
                { t: 'Atend. Fora Horário', v: stats.foraHorario, i: '🌙', c: 'text-blue-600', b: 'bg-blue-50' }
            ].map((k, i) => (
                <div key={i} className="bg-white border border-purple-50 rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group">
                    <div className="flex items-center justify-between mb-4"><div className={`${k.b} p-2 rounded-lg`}><span className={`text-xl ${k.c}`}>{k.i}</span></div></div>
                    <div><p className="text-gray-500 text-sm font-medium">{k.t}</p><h3 className="text-2xl font-bold text-gray-900">{k.v}</h3></div>
                </div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
             <div className="bg-white border border-purple-50 rounded-xl shadow-sm p-6 h-80">
                <h2 className="text-lg font-semibold mb-6 text-gray-900">Volume de Mensagens (7 dias)</h2>
                <ResponsiveContainer width="100%" height="80%">
                    <LineChart data={dadosSemana}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#9333ea" strokeWidth={3} dot={{r:4, fill:'#9333ea'}} />
                    </LineChart>
                </ResponsiveContainer>
             </div>
             <div className="bg-white border border-purple-50 rounded-xl shadow-sm p-6 h-80">
                <h2 className="text-lg font-semibold mb-6 text-gray-900">Horários de Pico</h2>
                <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={horasData}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} />
                         <YAxis hide />
                         <Tooltip />
                         <Bar dataKey="value" fill="#a855f7" radius={[4,4,0,0]} />
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white border border-purple-50 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4 text-gray-900">Principais Dúvidas</h2>
                <ul className="space-y-4 mt-4">
                    {stats.topDuvidas.map((d, i) => (
                        <li key={i} className="flex items-center justify-between text-sm border-b border-purple-50 pb-3 last:border-0">
                            <div className="flex items-center"><span className="w-5 h-5 rounded-full bg-purple-100 text-purple-600 text-xs flex items-center justify-center font-bold mr-3">{i+1}</span><span className="text-gray-700 font-medium">{d.nome}</span></div>
                            <span className="text-purple-600 font-bold bg-purple-50 px-2 py-1 rounded-md text-xs">{d.percentual}%</span>
                        </li>
                    ))}
                    {stats.topDuvidas.length === 0 && <p className="text-gray-400 text-center text-sm py-4 italic">Aguardando dados...</p>}
                </ul>
            </div>
        </div>
    </div>
  );
}