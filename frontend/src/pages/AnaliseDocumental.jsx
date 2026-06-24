import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { Card, Badge, Button, Alert } from '../components/ui';

const STATUS_BADGE = {
  CADASTRO_PENDENTE: ['gray', 'Cadastro pendente'],
  EM_ANALISE: ['yellow', 'Em análise'],
  DOCUMENTACAO_OK: ['green', 'Documentação ok'],
  DOCUMENTACAO_PENDENTE: ['red', 'Pendência encontrada'],
};

const TIPO_LABEL = {
  cartaoCnpj: 'Cartão CNPJ',
  contratoSocial: 'Contrato social',
  documentosRepresentante: 'Doc. representante',
  certidoesNegativas: 'Certidões negativas',
  cotacoes: 'Cotações (3 orçamentos)',
  cotacao1: 'Cotação 1',
  cotacao2: 'Cotação 2',
  cotacao3: 'Cotação 3',
};

const DOC_BADGE = {
  OK: ['green', '✓ OK'],
  VENCIDO: ['red', '✗ Vencida'],
  AUSENTE: ['red', '✗ Ausente'],
  INCOMPLETO: ['yellow', '⚠ Incompleto'],
};

function DocChecklist({ documentos }) {
  if (!documentos?.length) return <p className="text-[12px] text-[#94a3b8]">Nenhum documento anexado.</p>;
  return (
    <div className="grid grid-cols-2 gap-2 mb-3">
      {documentos.map((doc) => {
        const [color, label] = DOC_BADGE[doc.status] || ['gray', doc.status];
        return (
          <div key={doc.id} className="flex items-center gap-2 px-2.5 py-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
            <span className="text-[13px]">📋</span>
            <span className="text-[12px] text-[#374151] flex-1 truncate">{TIPO_LABEL[doc.tipo] || doc.tipo}</span>
            <Badge color={color}>{label}</Badge>
          </div>
        );
      })}
    </div>
  );
}

function PrestadorCard({ p, onAnalisar, onCorrigir, analisando, corrigindo }) {
  const navigate = useNavigate();
  const [color, label] = STATUS_BADGE[p.status] || ['gray', p.status];
  const pendencias = p.documentos?.filter((d) => d.status !== 'OK') || [];
  const jaAnalisado = ['DOCUMENTACAO_OK', 'DOCUMENTACAO_PENDENTE'].includes(p.status);

  return (
    <div className="border border-[#E2E8F0] rounded-lg p-4 mb-3 last:mb-0">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-[13px] font-semibold text-[#374151]">{p.razaoSocial}</div>
          <div className="text-[11px] text-[#64748b] mt-0.5">
            Cadastrado em {new Date(p.createdAt).toLocaleDateString('pt-BR')} · {p.objetoContrato} · {p.municipio}
          </div>
        </div>
        <Badge color={color}>{label}</Badge>
      </div>

      <div className="text-[11px] font-semibold text-[#94a3b8] uppercase tracking-wider mb-2">Checklist documental</div>
      <DocChecklist documentos={p.documentos} />

      {pendencias.length > 0 && jaAnalisado && (
        <Alert type="danger">
          <strong>Irregularidades encontradas:</strong>
          <ul className="mt-1 list-disc list-inside">
            {pendencias.map((d) => (
              <li key={d.id}>{TIPO_LABEL[d.tipo] || d.tipo} — {d.status === 'VENCIDO' ? 'vencido' : d.status === 'AUSENTE' ? 'ausente' : 'incompleto'}</li>
            ))}
          </ul>
        </Alert>
      )}

      {p.status === 'DOCUMENTACAO_OK' && (
        <Alert type="success">Documentação válida. Pronto para gerar contrato.</Alert>
      )}

      <div className="flex gap-2 mt-2 flex-wrap">
        <Button variant="ghost" onClick={() => alert('Funcionalidade de e-mail será integrada em produção.')}>
          ✉ Notificar prestador
        </Button>
        {!jaAnalisado && (
          <Button disabled={analisando === p.id} onClick={() => onAnalisar(p.id)}>
            {analisando === p.id ? 'Analisando...' : '🔍 Analisar documentação'}
          </Button>
        )}
        {p.status === 'DOCUMENTACAO_PENDENTE' && (
          <Button
            variant="ghost"
            disabled={corrigindo === p.id}
            onClick={() => onCorrigir(p.id)}
          >
            {corrigindo === p.id ? 'Resetando...' : '↩ Corrigir e reanalisar'}
          </Button>
        )}
        {p.status === 'DOCUMENTACAO_OK' && (
          <Button onClick={() => navigate('/geracao')}>→ Gerar contrato</Button>
        )}
      </div>
    </div>
  );
}

export default function AnaliseDocumental() {
  const [prestadores, setPrestadores] = useState([]);
  const [analisando, setAnalisando] = useState(null);
  const [corrigindo, setCorrigindo] = useState(null);
  const [erro, setErro] = useState(null);
  const [aba, setAba] = useState('pendentes');

  function carregar() {
    api.get('/prestadores').then((res) => setPrestadores(res.data)).catch(() => {});
  }

  useEffect(carregar, []);

  async function analisar(prestadorId) {
    setAnalisando(prestadorId);
    setErro(null);
    try {
      await api.post(`/documentos/analisar/${prestadorId}`);
      carregar();
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao analisar documentação.');
    } finally {
      setAnalisando(null);
    }
  }

  async function corrigir(prestadorId) {
    setCorrigindo(prestadorId);
    setErro(null);
    try {
      await api.post(`/documentos/corrigir/${prestadorId}`);
      setAba('pendentes');
      carregar();
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao resetar documentação.');
    } finally {
      setCorrigindo(null);
    }
  }

  const pendentes = prestadores.filter((p) => ['CADASTRO_PENDENTE', 'EM_ANALISE'].includes(p.status));
  const aprovados = prestadores.filter((p) => p.status === 'DOCUMENTACAO_OK');
  const rejeitados = prestadores.filter((p) => p.status === 'DOCUMENTACAO_PENDENTE');

  const abas = [
    { id: 'pendentes', label: 'Pendentes', count: pendentes.length, color: 'yellow' },
    { id: 'aprovados', label: 'Aprovados', count: aprovados.length, color: 'green' },
    { id: 'rejeitados', label: 'Com pendências', count: rejeitados.length, color: 'red' },
  ];

  const lista = aba === 'pendentes' ? pendentes : aba === 'aprovados' ? aprovados : rejeitados;

  return (
    <div>
      {pendentes.length > 0 && (
        <Alert type="warning">
          <strong>{pendentes.length} processo{pendentes.length > 1 ? 's' : ''} aguarda{pendentes.length === 1 ? '' : 'm'} análise documental.</strong>{' '}
          O sistema identifica automaticamente pendências antes da geração do contrato.
        </Alert>
      )}

      {erro && <Alert type="danger">{erro}</Alert>}

      <Card>
        <div className="flex gap-0.5 border-b border-[#E2E8F0] mb-5 -mt-1">
          {abas.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              className={`flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-medium border-b-2 transition-colors
                ${aba === a.id ? 'text-[#2196F3] border-[#2196F3]' : 'text-[#64748b] border-transparent hover:text-[#1a2b42]'}`}
            >
              {a.label}
              {a.count > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full
                  ${a.color === 'yellow' ? 'bg-[#FEF9C3] text-[#854D0E]' : a.color === 'green' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                  {a.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {lista.length === 0 ? (
          <p className="text-[12.5px] text-[#64748b] py-4 text-center">
            {aba === 'pendentes' ? 'Nenhum processo aguardando análise.' :
             aba === 'aprovados' ? 'Nenhum processo aprovado ainda.' :
             'Nenhum processo com pendências.'}
          </p>
        ) : (
          lista.map((p) => (
            <PrestadorCard key={p.id} p={p} onAnalisar={analisar} onCorrigir={corrigir} analisando={analisando} corrigindo={corrigindo} />
          ))
        )}
      </Card>
    </div>
  );
}
