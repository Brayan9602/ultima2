import React, { useState } from 'react';
import { WEBHOOK_URL } from '../utils';

export default function Login({ onLogin }: { onLogin: (u: any) => void }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', params: { email, senha } })
      });
      const data = await res.json();
      let user = Array.isArray(data) ? data[0] : data;
      if (user && user.email === email && user.senha === senha) {
         localStorage.setItem('user', JSON.stringify({ nome: user.nome, email }));
         if(user.webhook_teste) localStorage.setItem('webhook_teste', user.webhook_teste);
         onLogin({ nome: user.nome, email });
      } else {
        throw new Error('Credenciais inválidas');
      }
    } catch (err) {
      setError('Credenciais inválidas ou erro no servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #2e1065 0%, #4c1d95 50%, #581c87 100%)' }}>
      <div className="bg-white/95 backdrop-blur rounded-xl shadow-2xl p-8 w-full max-w-md border border-purple-100 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-600 rounded-lg mx-auto flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Radar IA</h1>
          <p className="text-gray-500 mt-2">Acesse para gerenciar seu atendimento</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Senha</label>
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-lg transition shadow-lg">
            {loading ? 'Validando...' : 'Entrar no Painel'}
          </button>
        </form>
      </div>
    </div>
  );
}