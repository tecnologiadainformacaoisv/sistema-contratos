import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import api from './lib/api';
import Dashboard from './pages/Dashboard';
import Cadastro from './pages/Cadastro';
import AnaliseDocumental from './pages/AnaliseDocumental';
import GeracaoContrato from './pages/GeracaoContrato';
import Assinatura from './pages/Assinatura';
import Vigencia from './pages/Vigencia';
import Relatorios from './pages/Relatorios';

const TITULOS = {
  '/': 'Dashboard',
  '/cadastro': 'Novo prestador',
  '/analise': 'Análise documental',
  '/geracao': 'Geração e aprovação',
  '/assinatura': 'Assinatura e arquivo',
  '/vigencia': 'Vigência e alertas',
  '/relatorios': 'Relatórios',
};

function Topbar() {
  const location = useLocation();
  const titulo = TITULOS[location.pathname] || 'Sistema de Contratos';
  const [resetando, setResetando] = useState(false);

  async function handleReset() {
    const confirmado = window.confirm(
      'Isso vai apagar todos os dados atuais (incluindo o que você tiver cadastrado nesta sessão) e recarregar o cenário fictício de demonstração. Continuar?'
    );
    if (!confirmado) return;

    setResetando(true);
    try {
      await api.post('/dev/reset-demo');
      window.location.href = '/';
    } catch {
      alert('Não foi possível resetar os dados de demonstração. Verifique se o backend está rodando.');
      setResetando(false);
    }
  }

  return (
    <div className="bg-white h-[52px] px-6 flex items-center justify-between border-b border-[#E2E8F0] shrink-0">
      <div className="text-[15px] font-semibold text-[#1a2b42]">{titulo}</div>
      <button
        onClick={handleReset}
        disabled={resetando}
        className="px-3 py-1.5 rounded-md text-[12px] font-medium border border-[#CBD5E1] text-[#64748b] hover:bg-[#F1F5F9] disabled:opacity-50"
        title="Apaga os dados atuais e recarrega o cenário fictício de demonstração"
      >
        {resetando ? 'Resetando...' : '↺ Resetar tutorial'}
      </button>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex h-screen bg-[#F0F4F8]">
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
        <div style={{ transform: 'rotate(-30deg)', opacity: 0.18 }} className="text-[120px] font-black text-red-600 select-none leading-none">
          TESTANDO
        </div>
      </div>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <div className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/analise" element={<AnaliseDocumental />} />
            <Route path="/geracao" element={<GeracaoContrato />} />
            <Route path="/assinatura" element={<Assinatura />} />
            <Route path="/vigencia" element={<Vigencia />} />
            <Route path="/relatorios" element={<Relatorios />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
