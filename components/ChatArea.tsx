import React, { useState, useEffect, useRef } from 'react';
import { GlobalState } from '../types';
import * as Utils from '../utils';

export default function ChatArea({ state, setState }: { state: GlobalState, setState: React.Dispatch<React.SetStateAction<GlobalState>> }) {
  const { conversaSelecionada, msgs, listaOficialIA, listaOficialHumano } = state;

  // Filter Logic for List
  const filteredChats = (() => {
      const map: any = {};
      msgs.forEach(m => {
          if (!map[m.remotejid]) map[m.remotejid] = { id: m.remotejid, last: m, count: 0, unread: 0 };
          map[m.remotejid].count++;
          if (new Date(m.timestamp).getTime() > new Date(map[m.remotejid].last.timestamp).getTime()) map[m.remotejid].last = m;
      });
      let list = Object.values(map).sort((a: any, b: any) => new Date(b.last.timestamp).getTime() - new Date(a.last.timestamp).getTime());
      if(state.filtroStatus !== 'todos') {
          list = list.filter((c: any) => {
              const isIA = listaOficialIA.includes(c.id);
              const isH = listaOficialHumano.includes(c.id);
              return state.filtroStatus === 'ia' ? isIA : (state.filtroStatus === 'humano' ? isH : true);
          });
      }
      if(state.filtroConversa) list = list.filter((c: any) => c.id.toLowerCase().includes(state.filtroConversa.toLowerCase()));
      return list;
  })();

  const selectedChatMsgs = msgs.filter(m => m.remotejid === conversaSelecionada).sort((a,b) => Utils.getTimestampMs(a.timestamp) - Utils.getTimestampMs(b.timestamp));

  return (
    <div className="h-full flex bg-white animate-fade-in">
        {(!conversaSelecionada) ? (
            <div className="w-full flex flex-col">
                <header className="bg-white px-8 py-6 border-b border-gray-100 shadow-sm z-10">
                    <div className="flex justify-between mb-6">
                        <h1 className="text-2xl font-bold">Atendimentos</h1>
                        <div className="bg-purple-50 text-purple-700 px-4 py-1.5 rounded-full text-xs font-bold border border-purple-100">{filteredChats.length} ativos</div>
                    </div>
                    <div className="flex gap-4">
                       <button onClick={() => setState(s => ({...s, filtroStatus: 'todos'}))} className={`px-4 py-2 rounded-full text-xs font-bold border ${state.filtroStatus === 'todos' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600'}`}>Todos</button>
                       <button onClick={() => setState(s => ({...s, filtroStatus: 'ia'}))} className={`px-4 py-2 rounded-full text-xs font-bold border ${state.filtroStatus === 'ia' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600'}`}>🤖 Com IA</button>
                       <button onClick={() => setState(s => ({...s, filtroStatus: 'humano'}))} className={`px-4 py-2 rounded-full text-xs font-bold border ${state.filtroStatus === 'humano' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600'}`}>👨‍💻 Com Humano</button>
                    </div>
                    <input type="text" placeholder="Buscar..." className="w-full mt-4 p-3 border rounded-xl bg-purple-50/30" onChange={e => setState(s => ({...s, filtroConversa: e.target.value}))} />
                </header>
                <div className="flex-1 overflow-y-auto">
                    {filteredChats.map((c: any) => {
                        const isIA = listaOficialIA.includes(c.id);
                        const role = Utils.getMsgRole(c.last);
                        const txt = Utils.extrairTexto(c.last.conversation_history).replace(/<[^>]*>/g, '').slice(0, 50);
                        return (
                            <div key={c.id} onClick={() => setState(s => ({...s, conversaSelecionada: c.id, telaAtual: 'conversas'}))} className="flex items-center px-4 py-4 cursor-pointer hover:bg-gray-50 border-b border-gray-50">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-gray-400 to-gray-500 flex items-center justify-center text-white font-bold">{c.id.substring(0,2)}</div>
                                <div className="ml-3 flex-1">
                                    <div className="flex justify-between"><h3 className="text-sm font-semibold">{c.id.replace('@s.whatsapp.net','')}</h3><span className="text-[10px] text-gray-400">{Utils.formatarData(c.last.timestamp)}</span></div>
                                    <div className="flex justify-between text-xs text-gray-500"><p>{txt}</p>{isIA && <span>🤖</span>}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        ) : (
            <div className="w-full flex flex-col h-full">
                <header className="bg-white px-6 py-3 border-b flex justify-between items-center shadow-sm">
                   <div className="flex items-center gap-3">
                       <button onClick={() => setState(s => ({...s, conversaSelecionada: null}))} className="text-gray-400 hover:text-purple-600"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg></button>
                       <h1 className="text-sm font-bold">{conversaSelecionada?.replace('@s.whatsapp.net','')}</h1>
                   </div>
                </header>
                <div className="flex-1 overflow-y-auto p-4 bg-chat-pattern">
                    {selectedChatMsgs.map((m, idx) => {
                        const role = Utils.getMsgRole(m);
                        const isUser = role === 'user';
                        const parts = Utils.processarPartesDaMensagem(Utils.extrairTexto(m.conversation_history || m.text));
                        return (
                            <div key={idx} className={`flex ${isUser ? 'justify-start' : 'justify-end'} mt-3`}>
                                <div className={`max-w-[85%] px-5 py-3 rounded-2xl ${isUser ? 'bg-white rounded-tl-none border-gray-100 shadow-sm text-gray-800' : 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-tr-none shadow-md'}`}>
                                    {parts.map((p, i) => (
                                        <div key={i}>
                                            {p.type === 'text' && <div dangerouslySetInnerHTML={{__html: p.content}} />}
                                            {p.type === 'image' && <img src={p.content} className="rounded-lg max-w-xs" />}
                                            {p.type === 'audio' && <audio controls src={p.content} />}
                                        </div>
                                    ))}
                                    <div className={`text-[10px] text-right mt-1 ${isUser ? 'text-gray-400' : 'text-purple-200'}`}>{Utils.formatarData(m.timestamp)}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                {/* Input Area (Simplified) */}
                <footer className="bg-white p-4 border-t">
                    <div className="flex gap-2">
                        <input type="text" placeholder="Digite uma mensagem..." className="flex-1 bg-gray-100 rounded-full px-4 py-2 outline-none" onKeyDown={(e) => {
                            if(e.key === 'Enter') {
                                // Send Logic placeholder
                                const txt = e.currentTarget.value;
                                if(txt) {
                                    fetch(Utils.WEBHOOK_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'responder_lead', email: state.user?.email, remotejid: conversaSelecionada, msg: txt, type: 'text' }) });
                                    e.currentTarget.value = '';
                                }
                            }
                        }}/>
                    </div>
                </footer>
            </div>
        )}
    </div>
  );
}