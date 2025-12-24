import React, { useState } from 'react';
import { GlobalState } from '../types';

export default function Training({ state, setState }: { state: GlobalState, setState: React.Dispatch<React.SetStateAction<GlobalState>> }) {
  const [input, setInput] = useState('');
  // Training logic involves sending msg to webhook with is_test: true
  // For brevity, UI structure only
  return (
    <div className="h-full flex flex-col bg-gray-100 animate-fade-in">
        <header className="bg-white px-6 py-3 border-b flex justify-between items-center shadow-sm">
            <h1 className="font-bold flex items-center gap-2">Estúdio de Teste <span className={`w-2 h-2 rounded-full ${state.webhookTeste ? 'bg-emerald-500' : 'bg-red-500'}`}></span></h1>
        </header>
        <div className="flex-1 overflow-y-auto bg-chat-pattern p-4">
            {state.treinamentoMsgs.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} mb-2`}>
                    <span className="bg-white p-2 rounded shadow text-sm">{m.text}</span>
                </div>
            ))}
        </div>
        <div className="p-4 bg-white border-t flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} className="flex-1 border rounded px-2" placeholder="Digite..." />
            <button className="bg-emerald-600 text-white px-4 rounded">Enviar</button>
        </div>
    </div>
  );
}