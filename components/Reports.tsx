import React from 'react';
import { GlobalState } from '../types';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Reports({ state }: { state: GlobalState, setState: any }) {
  // Mock logic for charts, in real app use calculateRelatoriosStats from original logic
  return (
    <div className="h-full bg-gray-50 overflow-y-auto p-6 animate-fade-in">
        <h1 className="text-2xl font-bold mb-6">Relatórios Avançados</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-80">
             <div className="bg-white p-6 rounded-xl shadow-sm">
                 <h3 className="mb-4 font-bold">Volume Diário</h3>
                 <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={state.stats.volumePorHora.map((v,i)=>({name:i, val:v}))}>
                         <CartesianGrid strokeDasharray="3 3" />
                         <XAxis dataKey="name" />
                         <YAxis />
                         <Tooltip />
                         <Bar dataKey="val" fill="#8b5cf6" />
                     </BarChart>
                 </ResponsiveContainer>
             </div>
        </div>
    </div>
  );
}