import React from 'react';
import { GlobalState } from '../types';
import * as Utils from '../utils';
import * as XLSX from 'xlsx';

export default function Leads({ state, setState }: { state: GlobalState, setState: React.Dispatch<React.SetStateAction<GlobalState>> }) {
  const exportExcel = () => {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(state.msgs.map(m => ({ ID: m.remotejid, Texto: Utils.extrairTexto(m.conversation_history) })));
      XLSX.utils.book_append_sheet(wb, ws, "Leads");
      XLSX.writeFile(wb, "leads.xlsx");
  };

  return (
    <div className="h-full bg-white animate-fade-in flex flex-col">
        <header className="px-8 py-6 border-b flex justify-between">
            <h1 className="text-2xl font-bold">Gestão de Leads</h1>
            <button onClick={exportExcel} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium">Exportar Excel</button>
        </header>
        <div className="p-8 overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr><th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Cliente</th><th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Última Msg</th></tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                    {/* Simplified list render */}
                    {state.clientes.map(c => (
                        <tr key={c}>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.replace('@s.whatsapp.net','')}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">-</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
}