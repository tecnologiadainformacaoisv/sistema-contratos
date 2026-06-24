import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Card, StatCard, Badge } from '../components/ui';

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

function estaVencidoSemDecisao(contrato) {
  return contrato.status === 'ATIVO' && new Date(contrato.vigenciaFim) < new Date();
}

function DonutChart({ ativos, aVencer, vencidos }) {
  const total = ativos + aVencer + vencidos || 1;
  const circ = 2 * Math.PI * 35;
  const pAtivo = (ativos / total) * circ;
  const pVencer = (aVencer / total) * circ;
  const pVencido = (vencidos / total) * circ;

  let offset = 0;
  const segs = [
    { valor: pAtivo, cor: '#2196F3', label: 'Ativos', count: ativos },
    { valor: pVencer, cor: '#F57C00', label: 'A vencer', count: aVencer },
    { valor: pVencido, cor: '#E53935', label: 'Vencidos', count: vencidos },
  ];

  return (
    <div className="flex items-center gap-4">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r="35" fill="none" stroke="#E2E8F0" strokeWidth="12" />
        {segs.map((seg, i) => {
          const el = (
            <circle
              key={i}
              cx="45" cy="45" r="35"
              fill="none"
              stroke={seg.cor}
              strokeWidth="12"
              strokeDasharray={`${seg.valor} ${circ - seg.valor}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 45 45)"
            />
          );
          offset += seg.valor;
          return el;
        })}
        <text x="45" y="49" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1a2b42">
          {ativos + aVencer + vencidos}
        </text>
      </svg>
      <div className="flex-1">
        {segs.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 mb-1.5">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: seg.cor }} />
            <span className="text-[11.5px] text-[#374151] flex-1">{seg.label}</span>
            <strong className="text-[11.5px] text-[#1a2b42]">{seg.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [contratos, setContratos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/contratos'), api.get('/alertas')])
      .then(([resC, resA]) => {
        setContratos(resC.data);
        setAlertas(resA.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const ativos = contratos.filter((c) => c.status === 'ATIVO' && !estaVencidoSemDecisao(c)).length;
  const vencidos = contratos.filter((c) => c.status === 'VENCIDO' || estaVencidoSemDecisao(c)).length;
  const aVencer = alertas.filter((a) => a.diasRestantes > 0).length;
  const valorTotal = contratos
    .filter((c) => c.status === 'ATIVO' && !estaVencidoSemDecisao(c))
    .reduce((acc, c) => acc + c.valorMensal, 0);

  return (
    <div>
      <div className="grid grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Contratos ativos" value={ativos} dotColor="#2196F3" sub="+8 este mês" />
        <StatCard label="Vencendo em 30 dias" value={aVencer} dotColor="#F57C00" sub="Requer atenção" />
        <StatCard label="Vencidos" value={vencidos} dotColor="#E53935" sub="Ação necessária" />
        <StatCard
          label="Valor total contratado"
          value={valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          sub="Ano vigente"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <Card title="Contratos por status">
          <DonutChart ativos={ativos} aVencer={aVencer} vencidos={vencidos} />
        </Card>

        <Card title="Alertas de vencimento">
          {alertas.length === 0 ? (
            <p className="text-[12.5px] text-[#64748b]">Nenhum alerta no momento.</p>
          ) : (
            alertas.slice(0, 5).map((a) => (
              <div
                key={a.contratoId}
                className="flex items-center justify-between border border-[#E2E8F0] rounded-lg px-3 py-2.5 mb-2 last:mb-0"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-[#374151]">{a.prestador}</div>
                  <div className="text-[11px] text-[#64748b]">
                    Vigência até {new Date(a.vigenciaFim).toLocaleDateString('pt-BR')}
                  </div>
                </div>
                <Badge color={a.nivel === 'VENCIDO' || a.nivel === 'CRITICO' ? 'red' : 'yellow'}>
                  {a.diasRestantes <= 0 ? 'Vencido' : `${a.diasRestantes} dias`}
                </Badge>
              </div>
            ))
          )}
        </Card>
      </div>

      <Card
        title="Contratos recentes"
        actions={
          <button className="text-[11px] font-medium text-[#64748b] border border-[#CBD5E1] px-2.5 py-1 rounded-md hover:bg-[#F1F5F9]">
            Ver todos
          </button>
        }
      >
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Prestador', 'Objeto', 'Município', 'Vigência', 'Valor mensal', 'Status', ''].map((h) => (
                <th key={h} className="text-left text-[11px] font-semibold text-[#64748b] uppercase tracking-wide px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!loading && contratos.length === 0 && (
              <tr>
                <td colSpan={7} className="text-[12.5px] text-[#64748b] px-3 py-4 text-center">
                  Nenhum contrato cadastrado ainda.
                </td>
              </tr>
            )}
            {contratos.slice(0, 10).map((c) => {
              const vencidoDisplay = estaVencidoSemDecisao(c);
              const statusKey = vencidoDisplay ? 'VENCIDO' : c.status;
              const [color, label] = STATUS_BADGE[statusKey] || ['gray', statusKey];
              const isVencer = !vencidoDisplay && alertas.some((a) => a.contratoId === c.id);
              return (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="text-[12.5px] text-[#374151] px-3 py-2.5 border-b border-[#F1F5F9] max-w-[130px] truncate">{c.prestador?.razaoSocial?.replace(' (DEMO)', '')}</td>
                  <td className="text-[12.5px] text-[#374151] px-3 py-2.5 border-b border-[#F1F5F9] max-w-[130px] truncate">{c.prestador?.objetoContrato}</td>
                  <td className="text-[12.5px] text-[#374151] px-3 py-2.5 border-b border-[#F1F5F9]">{c.prestador?.municipio}</td>
                  <td className="text-[12.5px] text-[#374151] px-3 py-2.5 border-b border-[#F1F5F9] whitespace-nowrap">
                    {new Date(c.vigenciaFim).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="text-[12.5px] text-[#374151] px-3 py-2.5 border-b border-[#F1F5F9] whitespace-nowrap">
                    {c.valorMensal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-3 py-2.5 border-b border-[#F1F5F9]">
                    <Badge color={color}>{label}</Badge>
                  </td>
                  <td className="px-3 py-2.5 border-b border-[#F1F5F9]">
                    <button
                      className="text-[11px] font-medium text-[#64748b] border border-[#CBD5E1] px-2 py-0.5 rounded hover:bg-[#F1F5F9]"
                      onClick={() => navigate(isVencer || vencidoDisplay ? '/vigencia' : '/geracao')}
                    >
                      {isVencer || vencidoDisplay ? 'Renovar' : 'Abrir'}
                    </button>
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
