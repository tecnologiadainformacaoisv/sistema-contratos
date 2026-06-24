import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, Badge, Button, Steps, Alert } from '../components/ui';

const SIGNATARIOS_PADRAO = [
  { papel: 'Gestora Contratual — Instituto São Vicente', iniciais: 'GC' },
  { papel: 'Representante do prestador', iniciais: 'RP' },
  { papel: 'Testemunha 1', iniciais: 'T1' },
];

function Initials({ label }) {
  return (
    <div className="w-9 h-9 rounded-full bg-[#DBEAFE] flex items-center justify-center text-[12px] font-bold text-[#1E40AF] shrink-0">
      {label}
    </div>
  );
}

function Signatarios({ contrato }) {
  const assinados = contrato.status === 'AGUARDANDO_ASSINATURA' ? 1 : 0;
  const total = SIGNATARIOS_PADRAO.length;
  const pct = Math.round((assinados / total) * 100);

  return (
    <div>
      <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Status das assinaturas</div>
      {SIGNATARIOS_PADRAO.map((s, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5 border border-[#E2E8F0] rounded-lg mb-2">
          <Initials label={s.iniciais} />
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] font-semibold text-[#374151]">
              {i === 1 ? contrato.prestador?.representanteNome || 'Representante' : s.papel.split(' — ')[0]}
            </div>
            <div className="text-[11px] text-[#64748b]">{s.papel}</div>
          </div>
          <Badge color={i === 0 ? 'green' : 'yellow'}>
            {i === 0 ? '✓ Assinado' : '⏳ Pendente'}
          </Badge>
        </div>
      ))}

      <div className="mt-3">
        <div className="flex justify-between text-[11px] text-[#64748b] mb-1.5">
          <span>{assinados} de {total} assinaturas</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
          <div className="h-full bg-[#2196F3] rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export default function Assinatura() {
  const [contratos, setContratos] = useState([]);
  const [todos, setTodos] = useState([]);
  const [enviando, setEnviando] = useState(null);
  const [arquivando, setArquivando] = useState(null);
  const [busca, setBusca] = useState('');

  function carregar() {
    api.get('/contratos').then((res) => {
      const data = res.data;
      setTodos(data);
      setContratos(data.filter((c) => ['APROVADO', 'AGUARDANDO_ASSINATURA'].includes(c.status)));
    });
  }

  useEffect(carregar, []);

  async function arquivar(contratoId) {
    setArquivando(contratoId);
    try {
      await api.post(`/contratos/${contratoId}/arquivar`, { usuario: 'Gestor Contratual' });
      carregar();
    } finally {
      setArquivando(null);
    }
  }

  async function enviarAssinatura(contratoId) {
    setEnviando(contratoId);
    try {
      await api.post(`/contratos/${contratoId}/assinatura`, {
        signatarios: ['Gestor ISV', 'Representante do prestador', 'Testemunha 1'],
      });
      carregar();
    } finally {
      setEnviando(null);
    }
  }

  const ativos = todos.filter((c) => ['ATIVO', 'ENCERRADO', 'SUBSTITUIDO'].includes(c.status));
  const arquivados = busca
    ? ativos.filter((c) =>
        c.prestador?.razaoSocial?.toLowerCase().includes(busca.toLowerCase()) ||
        String(c.id).includes(busca)
      )
    : ativos;

  return (
    <div>
      <Steps atual={4} etapas={['Documentação', 'Contrato gerado', 'Aprovado', 'Assinatura e arquivo']} />

      <Alert type="warning">
        Ferramenta de assinatura digital ainda não definida (DocuSign, D4Sign, Gov.br). O envio registra a solicitação localmente.
      </Alert>

      <div className="grid grid-cols-2 gap-4">
        <div>
          {contratos.length === 0 ? (
            <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-8 text-center text-[12.5px] text-[#64748b]">
              Nenhum contrato aprovado aguardando assinatura.
            </div>
          ) : (
            contratos.map((c) => (
              <div key={c.id} className="bg-white rounded-[10px] border border-[#E2E8F0] p-5 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[13px] font-semibold text-[#374151]">
                    Contrato nº {String(c.id).padStart(3, '0')}/2026
                  </div>
                  <Badge color={c.status === 'AGUARDANDO_ASSINATURA' ? 'orange' : 'yellow'}>
                    {c.status === 'AGUARDANDO_ASSINATURA' ? 'Aguardando assinaturas' : 'Aprovado'}
                  </Badge>
                </div>

                {c.status === 'AGUARDANDO_ASSINATURA' && (
                  <Alert type="info">
                    Convertido para PDF. Enviado para assinatura digital em {new Date(c.aprovadoEm || Date.now()).toLocaleDateString('pt-BR')}.
                  </Alert>
                )}

                <div className="text-[12px] text-[#64748b] mb-3">{c.prestador?.razaoSocial}</div>

                <Signatarios contrato={c} />

                <div className="flex gap-2 mt-4 flex-wrap">
                  <a
                    href={`/api/contratos/${c.id}/pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#CBD5E1] text-[12.5px] font-medium text-[#374151] hover:bg-[#F1F5F9] transition-colors"
                  >
                    📄 Baixar PDF
                  </a>
                  <Button variant="ghost" className="flex-1" onClick={() => alert('Link reenviado (mock)')}>
                    ↻ Reenviar link
                  </Button>
                  {c.status === 'APROVADO' && (
                    <Button
                      className="flex-1"
                      disabled={enviando === c.id}
                      onClick={() => enviarAssinatura(c.id)}
                    >
                      {enviando === c.id ? 'Enviando...' : 'Enviar para assinatura'}
                    </Button>
                  )}
                  {c.status === 'AGUARDANDO_ASSINATURA' && (
                    <Button
                      variant="warning"
                      className="flex-1"
                      disabled={arquivando === c.id}
                      onClick={() => arquivar(c.id)}
                    >
                      {arquivando === c.id ? 'Arquivando...' : '📁 Arquivar assinado'}
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <Card title="Arquivo de contratos">
          <input
            type="text"
            placeholder="🔍  Buscar por prestador ou nº..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full px-[11px] py-2 border border-[#CBD5E1] rounded-md text-[13px] text-[#1a2b42] outline-none focus:border-[#2196F3] mb-3"
          />

          <div className="flex gap-1.5 flex-wrap mb-3">
            {['Todos', '2026', '2025', 'Saúde', 'Fortaleza'].map((chip, i) => (
              <button
                key={chip}
                className={`px-2.5 py-1 rounded-full border text-[11.5px] transition-colors
                  ${i === 0 ? 'bg-[#2196F3] text-white border-[#2196F3]' : 'border-[#CBD5E1] text-[#475569] hover:bg-[#2196F3] hover:text-white hover:border-[#2196F3]'}`}
              >
                {chip}
              </button>
            ))}
          </div>

          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Nº', 'Prestador', 'Data', 'Versão'].map((h) => (
                  <th key={h} className="text-left text-[11px] font-semibold text-[#64748b] uppercase tracking-wide px-2 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {arquivados.length === 0 && (
                <tr><td colSpan={4} className="px-2 py-4 text-center text-[12px] text-[#94a3b8]">Nenhum contrato arquivado.</td></tr>
              )}
              {arquivados.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-2 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9]">{String(c.id).padStart(3, '0')}/2026</td>
                  <td className="px-2 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9] max-w-[120px] truncate">{c.prestador?.razaoSocial?.replace(' (DEMO)', '')}</td>
                  <td className="px-2 py-2.5 text-[12px] text-[#374151] border-b border-[#F1F5F9]">{new Date(c.vigenciaInicio || c.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td className="px-2 py-2.5 border-b border-[#F1F5F9]">
                    <Badge color={c.aditivos?.length > 0 ? 'blue' : 'green'}>
                      {c.aditivos?.length > 0 ? `v${c.aditivos.length + 1} aditivo` : 'v1'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
