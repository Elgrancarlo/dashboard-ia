'use client';

import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Performance {
  data: string;
  leads_recebidos: number;
  convertidos: number;
  taxa_conversao_percent: number;
  vendas_recuperadas: number;
  receita_recuperada: number;
}

export default function Dashboard() {
  const [data, setData] = useState<Performance[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchData();
  }, [days]);

  const fetchData = async () => {
    const { data: result } = await supabase
      .from('vw_performance_ia')
      .select('*')
      .order('data', { ascending: false })
      .limit(days);

    setData(result || []);
    setLoading(false);
  };

  const totalLeads = data.reduce((a, b) => a + b.leads_recebidos, 0);
  const totalConvertidos = data.reduce((a, b) => a + b.convertidos, 0);
  const taxaGeral = totalLeads > 0 ? ((totalConvertidos / totalLeads) * 100).toFixed(1) : '0';
  const receitaTotal = data.reduce((a, b) => a + b.receita_recuperada, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard IA de Recuperação</h1>
        <p className="text-gray-600 mb-8">Performance da IA - Sistema Milionário</p>

        <div className="flex gap-3 mb-8">
          {[7, 15, 30, 60].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-5 py-2 rounded-full text-sm font-medium ${days === d ? 'bg-blue-600 text-white' : 'bg-white border'}`}
            >
              Últimos {d} dias
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow">
            <p className="text-gray-500 text-sm">Leads Recebidos</p>
            <p className="text-4xl font-bold mt-2">{totalLeads}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow">
            <p className="text-gray-500 text-sm">Taxa de Conversão</p>
            <p className="text-4xl font-bold mt-2 text-green-600">{taxaGeral}%</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow">
            <p className="text-gray-500 text-sm">Vendas Recuperadas</p>
            <p className="text-4xl font-bold mt-2">{totalConvertidos}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow">
            <p className="text-gray-500 text-sm">Receita Recuperada</p>
            <p className="text-4xl font-bold mt-2 text-green-600">R$ {receitaTotal.toLocaleString('pt-BR')}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow mb-10">
          <h2 className="text-xl font-semibold mb-6">Leads e Conversões por Dia</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="leads_recebidos" stroke="#3b82f6" strokeWidth={3} name="Leads" />
              <Line type="monotone" dataKey="convertidos" stroke="#10b981" strokeWidth={3} name="Convertidos pela IA" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-3xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left">Data</th>
                <th className="px-6 py-4 text-left">Leads</th>
                <th className="px-6 py-4 text-left">Convertidos</th>
                <th className="px-6 py-4 text-left">Taxa %</th>
                <th className="px-6 py-4 text-left">Receita Recuperada</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-t">
                  <td className="px-6 py-4">{row.data}</td>
                  <td className="px-6 py-4 font-medium">{row.leads_recebidos}</td>
                  <td className="px-6 py-4 font-medium text-green-600">{row.convertidos}</td>
                  <td className="px-6 py-4 font-medium">{row.taxa_conversao_percent}%</td>
                  <td className="px-6 py-4 font-medium">R$ {row.receita_recuperada.toLocaleString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}