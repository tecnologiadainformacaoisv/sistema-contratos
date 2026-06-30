import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Card, Badge, Button, Input, Select, Steps, Alert } from '../components/ui';


const STATUS_BADGE = {
  MINUTA_GERADA: ['gray', 'Rascunho'],
  AGUARDANDO_APROVACAO: ['yellow', 'Aguardando aprovação'],
  APROVADO: ['green', 'Aprovado'],
  AGUARDANDO_ASSINATURA: ['blue', 'Ag. assinatura'],
  ATIVO: ['green', 'Ativo'],
};

function Timeline({ logs }) {
  const itens = [
    { titulo: 'Documentação validada pelo sistema', feito: true },
    { titulo: 'Minuta gerada automaticamente', feito: true },
    ...(logs || []).map((l) => ({
      titulo: `Aprovado por ${l.usuario}`,
      desc: new Date(l.criadoEm).toLocaleString('pt-BR'),
      feito: true,
      ativo: false,
    })),
    { titulo: 'Aguardando aprovação do gestor', feito: false, ativo: (logs || []).length === 0 },
    { titulo: 'Conversão para PDF', feito: false },
    { titulo: 'Envio para assinatura digital', feito: false },
  ];

  return (
    <div className="relative pl-6">
      <div className="absolute left-[7px] top-1 bottom-1 w-0.5 bg-[#E2E8F0]" />
      {itens.map((item, i) => (
        <div key={i} className="relative mb-3.5 last:mb-0">
          <div className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white z-10
            ${item.feito ? 'bg-[#2196F3]' : item.ativo ? 'bg-[#F57C00]' : 'bg-[#CBD5E1]'}`} />
          <div className="text-[12.5px] font-semibold text-[#374151]">{item.titulo}</div>
          {item.desc && <div className="text-[11px] text-[#94a3b8] mt-0.5">{item.desc}</div>}
          {!item.feito && !item.ativo && <div className="text-[11px] text-[#94a3b8]">Pendente</div>}
        </div>
      ))}
    </div>
  );
}

function ContratoPreview({ contrato, prestador }) {
  if (!contrato) {
    return (
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 min-h-[260px] flex items-center justify-center text-[12px] text-[#94a3b8]">
        Preencha o formulário ao lado e clique em "Gerar minuta" para visualizar o contrato.
      </div>
    );
  }

  const v = (val) => <span className="text-[#2196F3] font-medium">{val}</span>;
  const numero = String(contrato.id).padStart(3, '0');

  return (
    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 text-[11.5px] text-[#374151] leading-relaxed overflow-y-auto max-h-[340px]">
      <div className="text-center font-bold mb-1 text-[12px]">CONTRATO DE PRESTAÇÃO DE SERVIÇOS Nº {numero}/2026</div>
      <div className="text-center text-[11px] text-[#64748b] mb-4">Instituto São Vicente — Gestão Administrativa</div>
      <div className="mb-2.5">
        <strong>Cláusula 1ª — Das partes</strong><br />
        Contratante: Instituto São Vicente (ISV)<br />
        Contratada: {v(prestador?.razaoSocial)}
      </div>
      <div className="mb-2.5">
        <strong>Cláusula 2ª — Do objeto</strong><br />
        {v(prestador?.objetoContrato)} para {v(prestador?.unidadeFavorecida)}.
      </div>
      <div className="mb-2.5">
        <strong>Cláusula 3ª — Do valor</strong><br />
        Mensal: {v(`R$ ${contrato.valorMensal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`)}
        {' '}| Anual: R$ {(contrato.valorMensal * 12)?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </div>
      <div className="mb-2.5">
        <strong>Cláusula 4ª — Da vigência</strong><br />
        {v(contrato.vigenciaInicio ? new Date(contrato.vigenciaInicio).toLocaleDateString('pt-BR') : '—')} a {v(contrato.vigenciaFim ? new Date(contrato.vigenciaFim).toLocaleDateString('pt-BR') : '—')}
      </div>
      <div className="text-[10.5px] text-[#94a3b8] mt-3">(...) demais cláusulas fixas conforme modelo institucional</div>
    </div>
  );
}

function ValidacaoContainer({ contrato, enviando, onConfirmar, onCancelar }) {
  const p = contrato.prestador;
  const valor = `R$ ${contrato.valorMensal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}${p?.unidadeMedida ? ` / ${p.unidadeMedida}` : ''}`;
  const vigencia = `${contrato.vigenciaInicio ? new Date(contrato.vigenciaInicio).toLocaleDateString('pt-BR') : '—'} a ${contrato.vigenciaFim ? new Date(contrato.vigenciaFim).toLocaleDateString('pt-BR') : '—'}`;

  const campos = [
    ['Prestador', p?.razaoSocial],
    ['CNPJ', p?.cnpj],
    ['Setor', p?.setor],
    ['Objeto', p?.objetoContrato],
    ['Valor mensal', valor],
    ['Vigência', vigencia],
  ];

  return (
    <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg p-4 mt-2">
      <div className="text-[12px] font-bold text-[#1E40AF] mb-2.5">Confira os dados antes de enviar ao fornecedor</div>
      {campos.map(([label, val]) => (
        <div key={label} className="flex gap-3 py-1 text-[12px]">
          <span className="text-[#64748b] w-28 shrink-0">{label}</span>
          <span className="text-[#1a2b42] font-medium">{val || '—'}</span>
        </div>
      ))}
      <Alert type="info">
        Ao confirmar, o contrato é aprovado e enviado automaticamente ao fornecedor — sem passo manual separado (envio por e-mail ainda pendente de configuração).
      </Alert>
      <div className="flex gap-2">
        <Button disabled={enviando} onClick={onConfirmar}>
          {enviando ? 'Enviando...' : '✓ Confirmar e enviar ao fornecedor'}
        </Button>
        <Button variant="ghost" onClick={onCancelar}>← Voltar</Button>
      </div>
    </div>
  );
}

export default function GeracaoContrato() {
  const [prestadores, setPrestadores] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [form, setForm] = useState({ modelo: '', meses: '12' });
  const [gerando, setGerando] = useState(false);
  const [editando, setEditando] = useState(null);
  const [revisando, setRevisando] = useState(null);
  const [confirmando, setConfirmando] = useState(null);
  const [erro, setErro] = useState(null);
  const [contratoGerado, setContratoGerado] = useState(null);
  const [prestadorSelecionado, setPrestadorSelecionado] = useState(null);

  function carregar() {
    api.get('/prestadores').then((res) => setPrestadores(res.data.filter((p) => p.status === 'DOCUMENTACAO_OK')));
    api.get('/contratos').then((res) => setContratos(res.data));
    api.get('/modelos').then((res) => {
      setModelos(res.data);
      setForm((f) => ({ ...f, modelo: f.modelo || res.data[0]?.id || '' }));
    });
  }

  useEffect(carregar, []);

  function calcVigenciaFim(inicio, meses) {
    if (!inicio || !meses) return '';
    const d = new Date(inicio);
    d.setMonth(d.getMonth() + parseInt(meses));
    return d.toISOString().split('T')[0];
  }

  async function gerarMinuta(e) {
    e.preventDefault();
    setGerando(true);
    setErro(null);
    try {
      const vigenciaFim = calcVigenciaFim(form.vigenciaInicio, form.meses);
      const res = await api.post('/contratos/gerar', {
        prestadorId: form.prestadorId,
        valorMensal: form.valorMensal,
        vigenciaInicio: form.vigenciaInicio,
        vigenciaFim,
        modeloContrato: form.modelo,
      });
      setContratoGerado(res.data);
      carregar();
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao gerar minuta.');
    } finally {
      setGerando(false);
    }
  }

  async function aprovar(contratoId, textoMinutaEditado) {
    await api.post(`/contratos/${contratoId}/aprovar`, {
      usuario: 'Gestor Contratual',
      textoMinutaEditado,
    });
    setEditando(null);
    setRevisando(null);
    carregar();
  }

  async function confirmarEnvio(contratoId) {
    setConfirmando(contratoId);
    try {
      await aprovar(contratoId);
    } finally {
      setConfirmando(null);
    }
  }

  const prestSel = prestadores.find((p) => p.id === Number(form.prestadorId));

  return (
    <div>
      <Steps atual={2} etapas={['Documentação', 'Gerar contrato', 'Aprovação', 'PDF + Assinatura']} />

      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card title="Configuração do contrato">
          {erro && <Alert type="danger">{erro}</Alert>}
          <form onSubmit={gerarMinuta}>
            <Select
              label="Prestador (documentação ok)"
              value={form.prestadorId || ''}
              onChange={(e) => {
                const p = prestadores.find((x) => x.id === Number(e.target.value));
                setForm((f) => ({ ...f, prestadorId: e.target.value, valorMensal: p?.valorMensal || '' }));
                setPrestadorSelecionado(p || null);
              }}
              required
            >
              <option value="">Selecionar prestador...</option>
              {prestadores.map((p) => <option key={p.id} value={p.id}>{p.razaoSocial}</option>)}
            </Select>

            <Select label="Modelo de contrato *" value={form.modelo} onChange={(e) => setForm((f) => ({ ...f, modelo: e.target.value }))} required>
              <option value="">Selecionar modelo...</option>
              {modelos.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </Select>

            <div className="grid grid-cols-2 gap-3">
              <Select label="Duração *" value={form.meses} onChange={(e) => setForm((f) => ({ ...f, meses: e.target.value }))} required>
                <option value="6">6 meses</option>
                <option value="12">12 meses</option>
                <option value="24">24 meses</option>
              </Select>
              <Input label="Início da vigência *" type="date" value={form.vigenciaInicio || ''} onChange={(e) => setForm((f) => ({ ...f, vigenciaInicio: e.target.value }))} required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input label="Valor mensal (R$) *" value={form.valorMensal || ''} onChange={(e) => setForm((f) => ({ ...f, valorMensal: e.target.value }))} required />
              <div className="mb-3.5">
                <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">Valor anual (calculado)</label>
                <input
                  readOnly
                  value={form.valorMensal ? `R$ ${(parseFloat(form.valorMensal) * 12).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : ''}
                  className="w-full px-[11px] py-2 border border-[#CBD5E1] rounded-md text-[13px] text-[#64748b] bg-[#F8FAFC] outline-none"
                />
              </div>
            </div>

            <Input label="Gestor responsável" value={form.gestor || 'Gestor Contratual — ISV'} onChange={(e) => setForm((f) => ({ ...f, gestor: e.target.value }))} />

            <Button type="submit" disabled={gerando} className="w-full">
              {gerando ? 'Gerando minuta...' : '⚡ Gerar minuta automaticamente'}
            </Button>
          </form>
        </Card>

        <Card
          title="Prévia do contrato"
          actions={contratoGerado && <Badge color="blue">Rascunho</Badge>}
        >
          <ContratoPreview contrato={contratoGerado} prestador={prestSel || prestadorSelecionado} />
        </Card>
      </div>

      <Card title="Histórico de aprovações e minutas geradas">
        {contratos.length === 0 ? (
          <p className="text-[12.5px] text-[#64748b]">Nenhuma minuta gerada ainda.</p>
        ) : (
          contratos.map((c) => {
            const [color, label] = STATUS_BADGE[c.status] || ['gray', c.status];
            return (
              <div key={c.id} className="border border-[#E2E8F0] rounded-lg p-4 mb-3 last:mb-0">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-[13px] font-semibold text-[#374151]">{c.prestador?.razaoSocial}</div>
                      <Badge color={color}>{label}</Badge>
                    </div>
                    {editando === c.id ? (
                      <textarea
                        defaultValue={c.textoMinuta}
                        id={`minuta-${c.id}`}
                        className="w-full h-32 text-[12px] border border-[#CBD5E1] rounded-md p-2 mb-2"
                      />
                    ) : (
                      <pre className="text-[11.5px] text-[#64748b] whitespace-pre-wrap max-h-28 overflow-y-auto bg-[#F8FAFC] p-2.5 rounded-md mb-2">
                        {c.textoMinuta}
                      </pre>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      {c.status === 'AGUARDANDO_APROVACAO' && (
                        editando === c.id ? (
                          <Button onClick={() => aprovar(c.id, document.getElementById(`minuta-${c.id}`).value)}>
                            Salvar e aprovar
                          </Button>
                        ) : revisando !== c.id && (
                          <>
                            <Button onClick={() => setRevisando(c.id)}>✓ Aprovar</Button>
                            <Button variant="ghost" onClick={() => setEditando(c.id)}>✏ Editar cláusula</Button>
                          </>
                        )
                      )}
                      {['APROVADO', 'AGUARDANDO_ASSINATURA', 'ATIVO'].includes(c.status) && (
                        <a
                          href={`/api/contratos/${c.id}/pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#CBD5E1] text-[12.5px] font-medium text-[#374151] hover:bg-[#F1F5F9] transition-colors"
                        >
                          📄 Baixar PDF
                        </a>
                      )}
                    </div>

                    {revisando === c.id && (
                      <ValidacaoContainer
                        contrato={c}
                        enviando={confirmando === c.id}
                        onConfirmar={() => confirmarEnvio(c.id)}
                        onCancelar={() => setRevisando(null)}
                      />
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-3">Histórico</div>
                    <Timeline logs={c.logsAprovacao} />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}
