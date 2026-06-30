import { useState } from 'react';
import api from '../lib/api';
import { Card, Button, Input, Select, Textarea, Alert, Steps } from '../components/ui';

const MUNICIPIOS = ['Fortaleza', 'Caucaia', 'Maracanaú', 'Sobral', 'Outros'];

const UNIDADES_MEDIDA = ['un', 'kg', 'g', 'l', 'ml', 'pct', 'cx', 'fardo', 'm²', 'm', 'h', 'mês', 'serv'];

// Etapas 7 e 8 — define para qual gestor de área os avisos de vencimento serão roteados.
const SETORES = [
  ['ADMINISTRATIVO', 'Administrativo'],
  ['RH', 'Recursos Humanos'],
  ['COMPRAS', 'Compras'],
  ['FINANCEIRO', 'Financeiro'],
];

const mask = {
  cnpj: (v) => v.replace(/\D/g, '').slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2}\.\d{3})(\d)/, '$1.$2')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2'),

  cpf: (v) => v.replace(/\D/g, '').slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2'),

  agencia: (v) => v.replace(/\D/g, '').slice(0, 6),

  conta: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 10);
    return d.length > 1 ? d.slice(0, -1) + '-' + d.slice(-1) : d;
  },

  valor: (v) => {
    const d = v.replace(/\D/g, '').slice(0, 10);
    if (!d) return '';
    const num = (parseInt(d, 10) / 100).toFixed(2);
    return num.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  },
};

const DOCS = [
  ['cartaoCnpj', 'Cartão CNPJ'],
  ['contratoSocial', 'Contrato social'],
  ['documentosRepresentante', 'Documentos do representante legal'],
  ['certidoesNegativas', 'Certidões negativas (municipal, estadual, federal, FGTS, trabalhista)', true],
];

const COTACOES = [
  ['cotacao1', 'Cotação / orçamento 1'],
  ['cotacao2', 'Cotação / orçamento 2'],
  ['cotacao3', 'Cotação / orçamento 3'],
];

function FileBox({ label, campo, multiple, arquivos, onFile }) {
  const files = arquivos[campo];
  const count = files ? (multiple ? Array.from(files).length : 1) : 0;
  return (
    <div className="mb-3">
      <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">{label}</label>
      <div className="border-2 border-dashed border-[#CBD5E1] rounded-lg p-3 bg-[#F8FAFC] hover:border-[#2196F3] hover:bg-[#EFF6FF] transition-colors relative">
        <input
          type="file"
          multiple={multiple}
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => onFile(campo, multiple ? e.target.files : e.target.files[0])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="text-center pointer-events-none">
          <div className="text-lg mb-0.5">📎</div>
          {count > 0 ? (
            <div className="text-[11px] font-semibold text-[#166534]">
              {count} arquivo{count > 1 ? 's' : ''} selecionado{count > 1 ? 's' : ''} ✓
            </div>
          ) : (
            <>
              <div className="text-[12px] text-[#64748b]">Clique para anexar</div>
              <div className="text-[10px] text-[#94a3b8]">PDF, JPG ou PNG — máx. 10 MB</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Etapa1({ form, onChange, onNext }) {
  function valido() {
    return form.razaoSocial && form.cnpj && form.representanteNome && form.representanteCpf &&
      form.municipio && form.setor && form.objetoContrato && form.valorMensal && form.vigenciaInicial &&
      form.banco && form.agencia && form.conta;
  }
  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="Dados do prestador">
        <Input label="Razão social *" value={form.razaoSocial || ''} onChange={(e) => onChange('razaoSocial', e.target.value)} placeholder="Ex.: Clínica São João Ltda" required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="CNPJ *" value={form.cnpj || ''} onChange={(e) => onChange('cnpj', mask.cnpj(e.target.value))} placeholder="00.000.000/0001-00" inputMode="numeric" required />
          <Input label="Inscrição estadual" value={form.inscricaoEstadual || ''} onChange={(e) => onChange('inscricaoEstadual', e.target.value.replace(/\D/g, ''))} placeholder="Opcional" inputMode="numeric" />
        </div>
        <Input label="Representante legal *" value={form.representanteNome || ''} onChange={(e) => onChange('representanteNome', e.target.value)} placeholder="Nome completo" required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="CPF do representante *" value={form.representanteCpf || ''} onChange={(e) => onChange('representanteCpf', mask.cpf(e.target.value))} placeholder="000.000.000-00" inputMode="numeric" required />
          <Input label="Cargo" value={form.representanteCargo || ''} onChange={(e) => onChange('representanteCargo', e.target.value)} placeholder="Ex.: Diretor" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Município *" value={form.municipio || ''} onChange={(e) => onChange('municipio', e.target.value)} required>
            <option value="">Selecionar...</option>
            {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
          </Select>
          <Input label="Unidade favorecida *" value={form.unidadeFavorecida || ''} onChange={(e) => onChange('unidadeFavorecida', e.target.value)} placeholder="Ex.: UPA Fortaleza" required />
        </div>
        <Select label="Setor responsável *" value={form.setor || ''} onChange={(e) => onChange('setor', e.target.value)} required>
          <option value="">Selecionar...</option>
          {SETORES.map(([valor, label]) => <option key={valor} value={valor}>{label}</option>)}
        </Select>
        <Textarea label="Objeto do contrato *" rows={2} value={form.objetoContrato || ''} onChange={(e) => onChange('objetoContrato', e.target.value)} placeholder="Descreva brevemente o serviço contratado..." required />
        <div className="grid grid-cols-3 gap-3">
          <Input label="Valor mensal (R$) *" value={form.valorMensal || ''} onChange={(e) => onChange('valorMensal', mask.valor(e.target.value))} placeholder="0,00" inputMode="numeric" required />
          <Select label="Unidade" value={form.unidadeMedida || ''} onChange={(e) => onChange('unidadeMedida', e.target.value)}>
            <option value="">—</option>
            {UNIDADES_MEDIDA.map((u) => <option key={u}>{u}</option>)}
          </Select>
          <Input label="Vigência inicial *" type="date" value={form.vigenciaInicial || ''} onChange={(e) => onChange('vigenciaInicial', e.target.value)} required />
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <Card title="Dados bancários">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Banco *" value={form.banco || ''} onChange={(e) => onChange('banco', e.target.value)} placeholder="Ex.: Bradesco" required />
            <Input label="Agência *" value={form.agencia || ''} onChange={(e) => onChange('agencia', mask.agencia(e.target.value))} placeholder="0000" inputMode="numeric" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Conta *" value={form.conta || ''} onChange={(e) => onChange('conta', mask.conta(e.target.value))} placeholder="00000-0" inputMode="numeric" required />
            <Select label="Tipo" value={form.tipoConta || 'Corrente'} onChange={(e) => onChange('tipoConta', e.target.value)}>
              <option>Corrente</option>
              <option>Poupança</option>
            </Select>
          </div>
          <Input label="Chave PIX" value={form.pix || ''} onChange={(e) => onChange('pix', e.target.value)} placeholder="CNPJ, e-mail ou telefone" />
        </Card>

        <Card title="Resumo — documentos a enviar na próxima etapa">
          {['Cartão CNPJ', 'Contrato social', 'Doc. representante legal', 'Certidões negativas (5)', '3 cotações/orçamentos'].map((d) => (
            <div key={d} className="flex items-center gap-2 py-1.5 border-b border-[#F1F5F9] last:border-0">
              <span className="text-[13px]">📋</span>
              <span className="text-[12.5px] text-[#374151] flex-1">{d}</span>
              <span className="text-[11px] text-[#94a3b8] bg-[#F1F5F9] px-2 py-0.5 rounded-full">Pendente</span>
            </div>
          ))}
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="ghost">Salvar rascunho</Button>
          <Button disabled={!valido()} onClick={onNext}>Avançar para documentos →</Button>
        </div>
      </div>
    </div>
  );
}

function Etapa2({ arquivos, onFile, onBack, onNext }) {
  const todos = DOCS.every(([campo]) => arquivos[campo]);
  return (
    <Card title="Documentos obrigatórios">
      <Alert type="info">
        Anexe todos os documentos abaixo. Certidões negativas: selecione os 5 arquivos de uma vez (Ctrl+clique).
      </Alert>
      <div className="grid grid-cols-2 gap-3">
        {DOCS.map(([campo, label, multiple]) => (
          <FileBox key={campo} label={label} campo={campo} multiple={!!multiple} arquivos={arquivos} onFile={onFile} />
        ))}
      </div>
      {!todos && (
        <Alert type="warning">Anexe todos os documentos obrigatórios acima para avançar.</Alert>
      )}
      <div className="flex justify-between mt-4">
        <Button variant="ghost" onClick={onBack}>← Voltar</Button>
        <Button onClick={onNext} disabled={!todos}>Avançar para cotações →</Button>
      </div>
    </Card>
  );
}

function Etapa3({ arquivos, onFile, onBack, onNext }) {
  const todasCotacoes = COTACOES.every(([campo]) => arquivos[campo]);
  return (
    <Card title="Cotações / orçamentos (mínimo 3)">
      <Alert type="warning">
        <strong>Critérios obrigatórios — cada cotação deve conter:</strong>
        <ul className="mt-1.5 space-y-0.5 list-none">
          {[
            '✓ Objetivo claro do serviço contratado',
            '✓ Unidade favorecida identificada',
            '✓ Validade mínima de 60 dias',
            '✓ Valores especificados mensais e anuais',
          ].map((item) => (
            <li key={item} className="text-[12px]">{item}</li>
          ))}
        </ul>
      </Alert>
      <div className="grid grid-cols-3 gap-3">
        {COTACOES.map(([campo, label]) => (
          <FileBox key={campo} label={label} campo={campo} arquivos={arquivos} onFile={onFile} />
        ))}
      </div>
      {!todasCotacoes && (
        <Alert type="warning">Anexe as 3 cotações para avançar.</Alert>
      )}
      <div className="flex justify-between mt-4">
        <Button variant="ghost" onClick={onBack}>← Voltar</Button>
        <Button onClick={onNext} disabled={!todasCotacoes}>Avançar para revisão →</Button>
      </div>
    </Card>
  );
}

function Etapa4({ form, arquivos, onBack, onSubmit, enviando }) {
  const totalDocs = [...DOCS, ...COTACOES].filter(([campo]) => arquivos[campo]).length;
  const totalEsperado = DOCS.length + COTACOES.length;
  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="Dados do prestador — revisão">
        {[
          ['Razão social', form.razaoSocial],
          ['CNPJ', form.cnpj],
          ['Representante', `${form.representanteNome} (${form.representanteCargo || 'cargo não informado'})`],
          ['CPF representante', form.representanteCpf],
          ['Município', form.municipio],
          ['Unidade', form.unidadeFavorecida],
          ['Setor', SETORES.find(([v]) => v === form.setor)?.[1] || '—'],
          ['Objeto', form.objetoContrato],
          ['Valor mensal', `R$ ${form.valorMensal}${form.unidadeMedida ? ` / ${form.unidadeMedida}` : ''}`],
          ['Vigência inicial', form.vigenciaInicial],
          ['Banco', `${form.banco} — Ag. ${form.agencia} C/C ${form.conta}`],
          ['PIX', form.pix || '—'],
        ].map(([label, valor]) => (
          <div key={label} className="flex gap-3 py-1.5 border-b border-[#F1F5F9] last:border-0 text-[12.5px]">
            <span className="text-[#64748b] w-32 shrink-0">{label}</span>
            <span className="text-[#1a2b42] font-medium">{valor}</span>
          </div>
        ))}
      </Card>

      <div className="flex flex-col gap-4">
        <Card title="Documentos anexados">
          {[...DOCS, ...COTACOES].map(([campo, label]) => (
            <div key={campo} className="flex items-center gap-2 py-1.5 border-b border-[#F1F5F9] last:border-0">
              <span className="text-[13px]">{arquivos[campo] ? '✅' : '📋'}</span>
              <span className="text-[12.5px] text-[#374151] flex-1">{label}</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${arquivos[campo] ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                {arquivos[campo] ? 'Enviado' : 'Pendente'}
              </span>
            </div>
          ))}
          <div className="mt-2 text-[11.5px] text-[#64748b]">{totalDocs} de {totalEsperado} documentos anexados</div>
        </Card>

        {totalDocs < totalEsperado && (
          <Alert type="warning">Há documentos não anexados. Você pode prosseguir, mas a análise poderá apontar pendências.</Alert>
        )}

        <div className="flex justify-between">
          <Button variant="ghost" onClick={onBack}>← Voltar</Button>
          <Button onClick={onSubmit} disabled={enviando}>
            {enviando ? 'Cadastrando...' : '✓ Cadastrar prestador'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Cadastro() {
  const [etapa, setEtapa] = useState(1);
  const [form, setForm] = useState({});
  const [arquivos, setArquivos] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  function handleChange(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function handleFile(campo, fileOrList) {
    setArquivos((a) => ({ ...a, [campo]: fileOrList }));
  }

  async function handleSubmit() {
    setEnviando(true);
    setMensagem(null);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      Object.entries(arquivos).forEach(([campo, fileOrList]) => {
        if (!fileOrList) return;
        const list = fileOrList instanceof FileList ? Array.from(fileOrList) : [fileOrList];
        list.forEach((file) => payload.append(campo, file));
      });
      await api.post('/prestadores', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMensagem({ tipo: 'success', texto: 'Prestador cadastrado com sucesso. Documentação encaminhada para análise.' });
      setForm({});
      setArquivos({});
      setEtapa(1);
    } catch (err) {
      setMensagem({ tipo: 'error', texto: err.response?.data?.error || 'Erro ao cadastrar prestador.' });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <Steps atual={etapa} etapas={['Dados do prestador', 'Documentos', 'Cotações', 'Revisão']} />

      {mensagem && (
        <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-[12.5px] ${
          mensagem.tipo === 'success'
            ? 'bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]'
            : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
        }`}>{mensagem.texto}</div>
      )}

      {etapa === 1 && <Etapa1 form={form} onChange={handleChange} onNext={() => setEtapa(2)} />}
      {etapa === 2 && <Etapa2 arquivos={arquivos} onFile={handleFile} onBack={() => setEtapa(1)} onNext={() => setEtapa(3)} />}
      {etapa === 3 && <Etapa3 arquivos={arquivos} onFile={handleFile} onBack={() => setEtapa(2)} onNext={() => setEtapa(4)} />}
      {etapa === 4 && <Etapa4 form={form} arquivos={arquivos} onBack={() => setEtapa(3)} onSubmit={handleSubmit} enviando={enviando} />}
    </div>
  );
}
