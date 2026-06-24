import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, StatCard, Badge } from '../components/ui';

const CHIPS = ['Geral', 'Por município', 'Por fornecedor', 'Por gestor', 'Financeiro'];

const STATUS_BADGE = {
  ATIVO: ['green', 'Ativo'],
  VENCIDO: ['red', 'Vencido'],
  ENCERRADO: ['gray', 'Encerrado'],
  SUBSTITUIDO: ['orange', 'Substituído'],
  APROVADO: ['blue', 'Aprovado'],
  AGUARDANDO_APROVACAO: ['yellow', 'Ag. aprovação'],
  AGUARDANDO_ASSINATURA: ['blue', 'Ag. assinatura'],
  MINUTA_GERADA: ['gray', 'Rascunho'],
};

function ProgressBar({ pct, label, valor }) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex justify-between text-[12px] mb-1">
        <span className="text-[#374151] truncate max-w-[60%]">{label}</span>
        <span className="text-[#64748b] shrink-0">{valor}</span>
      </div>
      <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
        <div className="h-full bg-[#2196F3] rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Relatorios() {
  const [contratos, setContratos] = useState([]);
  const [chipAtivo, setChipAtivo] = useState('Geral');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    api.get('/contratos').then((res) => setContratos(res.data));
  }, []);

  const ativos = contratos.filter((c) => c.status === 'ATIVO').length;
  const vencidos = contratos.filter((c) => c.status === 'VENCIDO' || (c.status === 'ATIVO' && new Date(c.vigenciaFim) < new Date())).length;
  const totalAditivos = contratos.reduce((acc, c) => acc + (c.aditivos?.length || 0), 0);
  const valorTotal = contratos.filter((c) => c.status === 'ATIVO').reduce((acc, c) => acc + c.valorMensal, 0);

  const porMunicipio = contratos.reduce((acc, c) => {
    const mun = c.prestador?.municipio || 'Não informado';
    if (!acc[mun]) acc[mun] = { ativos: 0, aVencer: 0, valor: 0 };
    if (c.status === 'ATIVO') {
      acc[mun].ativos++;
      acc[mun].valor += c.valorMensal;
      const dias = Math.ceil((new Date(c.vigenciaFim) - new Date()) / (1000 * 60 * 60 * 24));
      if (dias <= 30) acc[mun].aVencer++;
    }
    return acc;
  }, {});

  const munEntries = Object.entries(porMunicipio).sort((a, b) => b[1].ativos - a[1].ativos);

  const aditivosPorContrato = contratos
    .filter((c) => (c.aditivos?.length || 0) > 0)
    .sort((a, b) => b.aditivos.length - a.aditivos.length)
    .slice(0, 5);

  const maxAditivos = aditivosPorContrato[0]?.aditivos?.length || 1;

  const contratosFiltrados = busca
    ? contratos.filter((c) =>
        c.prestador?.razaoSocial?.toLowerCase().includes(busca.toLowerCase()) ||
        c.prestador?.municipio?.toLowerCase().includes(busca.toLowerCase())
      )
    : contratos;

  function exportar(formato) {
    alert(`Exportação ${formato} disponível em produção.`);
  }

  return (
    <div>
      <div className="flex gap-1.5 flex-wrap mb-5">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => setChipAtivo(chip)}
            className={`px-3 py-1.5 rounded-full border text-[11.5px] transition-colors
              ${chipAtivo === chip ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'border-[#CBD5E1] text-[#475569] hover:bg-[#2196F3] hover:text-white hover:border-[#2196F3]'}`}
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total de contratos" value={contratos.length} sub="ano vigente" />
        <StatCard
          label="Valor total contratado"
          value={valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          sub={`Mensal: ${(valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}
        />
        <StatCard label="Aditivos gerados" value={totalAditivos} sub={`Taxa renovação: ${contratos.length ? Math.round((totalAditivos / contratos.length) * 100) : 0}%`} />
        <StatCard label="Contratos vencidos" value={vencidos} sub="requer ação do gestor" dotColor="#E53935" />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card title="Contratos por município">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Município', 'Ativos', 'A vencer', 'Valor/mês'].map((h) => (
                  <th key={h} className="text-left text-[11px] font-semibold text-[#64748b] uppercase tracking-wide px-2 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {munEntries.length === 0 && (
                <tr><td colSpan={4} className="px-2 py-4 text-center text-[12px] text-[#94a3b8]">Sem dados.</td></tr>
              )}
              {munEntries.map(([mun, dados]) => (
                <tr key={mun} className="hover:bg-[#F8FAFC]">
                  <td className="px-2 py-2.5 text-[12.5px] text-[#374151] border-b border-[#F1F5F9]">{mun}</td>
                  <td className="px-2 py-2.5 text-[12.5px] font-semibold text-[#1a2b42] border-b border-[#F1F5F9]">{dados.ativos}</td>
                  <td className="px-2 py-2.5 border-b border-[#F1F5F9]">
                    {dados.aVencer > 0 ? <Badge color="yellow">{dados.aVencer}</Badge> : <span className="text-[12px] text-[#94a3b8]">—</span>}
                  </td>
                  <td className="px-2 py-2.5 text-[12.5px] text-[#374151] border-b border-[#F1F5F9]">
                    {dados.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Aditivos por contrato">
          {aditivosPorContrato.length === 0 ? (
            <p className="text-[12.5px] text-[#64748b]">Nenhum aditivo registrado ainda.</p>
          ) : (
            aditivosPorContrato.map((c) => (
              <ProgressBar
                key={c.id}
                label={c.prestador?.razaoSocial?.replace(' (DEMO)', '') || '—'}
                valor={`${c.aditivos.length} aditivo${c.aditivos.length > 1 ? 's' : ''}`}
                pct={Math.round((c.aditivos.length / maxAditivos) * 100)}
              />
            ))
          )}
          <div className="flex gap-2 mt-4">
            <button onClick={() => exportar('CSV')}
              className="flex-1 px-3 py-1.5 rounded-md text-[12px] font-medium border border-[#CBD5E1] text-[#64748b] hover:bg-[#F1F5F9]">
              ⬇ Exportar CSV
            </button>
            <button onClick={() => exportar('PDF')}
              className="flex-1 px-3 py-1.5 rounded-md text-[12px] font-medium border border-[#CBD5E1] text-[#64748b] hover:bg-[#F1F5F9]">
              ⬇ Exportar PDF
            </button>
          </div>
        </Card>
      </div>

      <Card
        title="Histórico completo de contratos"
        actions={
          <div className="flex gap-2">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="🔍 Buscar..."
              className="px-3 py-1.5 border border-[#CBD5E1] rounded-md text-[12.5px] text-[#1a2b42] outline-none w-48"
            />
          </div>
        }
      >
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Nº', 'Prestador', 'Município', 'Unidade', 'Vigência', 'Valor/mês', 'Status'].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-[#64748b] uppercase tracking-wide px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {contratosFiltrados.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-4 text-center text-[12px] text-[#94a3b8]">Nenhum contrato encontrado.</td></tr>
            )}
            {contratosFiltrados.map((c) => {
              const [color, label] = STATUS_BADGE[c.status] || ['gray', c.status];
              const vencidoDisplay = c.status === 'ATIVO' && new Date(c.vigenciaFim) < new Date();
              return (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9]">{String(c.id).padStart(3, '0')}/2026</td>
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9] max-w-[130px] truncate">{c.prestador?.razaoSocial?.replace(' (DEMO)', '')}</td>
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9]">{c.prestador?.municipio}</td>
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9] max-w-[100px] truncate">{c.prestador?.unidadeFavorecida}</td>
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9] whitespace-nowrap">
                    {new Date(c.vigenciaInicio).toLocaleDateString('pt-BR')} – {new Date(c.vigenciaFim).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9] whitespace-nowrap">
                    {c.valorMensal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-3 py-2.5 border-b border-[#F1F5F9]">
                    <Badge color={vencidoDisplay ? 'red' : color}>{vencidoDisplay ? 'Vencido' : label}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
