import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Alert, Button } from '../components/ui';

function VigCard({ alerta, onClick }) {
  const dias = alerta.diasRestantes;
  const vencido = dias <= 0;
  const critico = dias > 0 && dias <= 7;
  const borderColor = vencido ? '#E53935' : critico ? '#F57C00' : '#F57C00';
  const numColor = vencido ? '#E53935' : '#F57C00';

  return (
    <div
      onClick={() => onClick(alerta)}
      className="flex items-center gap-3 px-3.5 py-3 mb-2 border border-[#E2E8F0] rounded-lg cursor-pointer hover:bg-[#F8FAFC] transition-colors"
      style={{ borderLeft: `3px solid ${borderColor}`, borderRadius: '0 8px 8px 0' }}
    >
      <div className="flex-1 min-w-0">
        <div className="text-[12.5px] font-semibold text-[#374151] truncate">{alerta.prestador}</div>
        <div className="text-[11px] text-[#64748b] mt-0.5">{alerta.municipio} · {alerta.objeto} · R$ {alerta.valorMensal?.toLocaleString('pt-BR')}/mês</div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[22px] font-bold leading-none" style={{ color: numColor }}>
          {vencido ? Math.abs(dias) : dias}
        </div>
        <div className="text-[10px] text-[#64748b]">{vencido ? 'dias atraso' : 'dias'}</div>
      </div>
    </div>
  );
}

function Modal({ alerta, onClose, onConfirm }) {
  const [tipo, setTipo] = useState(null);
  const [novoPrazo, setNovoPrazo] = useState('12');
  const [novoValor, setNovoValor] = useState('');
  const [texto, setTexto] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!alerta) return null;

  async function confirmar() {
    if (!tipo) return;
    setSalvando(true);
    await onConfirm(alerta.contratoId, tipo, texto, tipo === 'RENOVACAO' ? novoValor : undefined, tipo === 'RENOVACAO' ? novoPrazo : undefined);
    setSalvando(false);
  }

  const opcoes = [
    {
      id: 'RENOVACAO',
      titulo: '↻ Renovar contrato',
      desc: 'Gera aditivo automaticamente com novo prazo. Segue para assinatura digital.',
    },
    {
      id: 'ENCERRAMENTO',
      titulo: '✗ Encerrar contrato',
      desc: 'Gera termo de distrato. Prestador recebe notificação e cópia assinada.',
    },
    {
      id: 'SUBSTITUICAO',
      titulo: '⇄ Substituir prestador',
      desc: 'Inicia novo ciclo de cadastro. Este contrato será encerrado após novo ser assinado.',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl w-[480px] max-h-[85vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div className="text-[14px] font-semibold text-[#1a2b42]">{alerta.prestador}</div>
          <button onClick={onClose} className="text-[#94a3b8] text-lg leading-none hover:text-[#475569]">×</button>
        </div>

        <div className="p-5">
          <Alert type="warning">
            {alerta.diasRestantes <= 0
              ? `Contrato vencido há ${Math.abs(alerta.diasRestantes)} dia(s). Defina o encaminhamento.`
              : `Vence em ${alerta.diasRestantes} dia(s). Defina o encaminhamento.`}
          </Alert>

          <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-3">Qual será a decisão?</div>
          <div className="flex flex-col gap-2 mb-4">
            {opcoes.map((op) => (
              <div
                key={op.id}
                onClick={() => setTipo(op.id)}
                className="border rounded-lg p-3 cursor-pointer transition-all"
                style={{
                  borderColor: tipo === op.id ? '#2196F3' : '#E2E8F0',
                  background: tipo === op.id ? '#EFF6FF' : 'white',
                }}
              >
                <div className="text-[13px] font-semibold text-[#374151] mb-0.5">{op.titulo}</div>
                <div className="text-[12px] text-[#64748b]">{op.desc}</div>
                {tipo === 'RENOVACAO' && op.id === 'RENOVACAO' && (
                  <div className="grid grid-cols-2 gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                    <div>
                      <label className="text-[11px] font-semibold text-[#374151] mb-1 block">Novo prazo (meses)</label>
                      <select value={novoPrazo} onChange={(e) => setNovoPrazo(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-[#CBD5E1] rounded-md text-[12.5px] text-[#1a2b42] outline-none bg-white">
                        <option>6</option><option>12</option><option>24</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#374151] mb-1 block">Novo valor mensal</label>
                      <input value={novoValor} onChange={(e) => setNovoValor(e.target.value)}
                        placeholder="R$ 0,00"
                        className="w-full px-2.5 py-1.5 border border-[#CBD5E1] rounded-md text-[12.5px] text-[#1a2b42] outline-none" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#374151] mb-1 block">Observações / texto do documento</label>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={3}
              placeholder="Detalhes sobre a decisão, termos adicionais..."
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[12.5px] text-[#1a2b42] outline-none resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[#E2E8F0]">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button disabled={!tipo || salvando} onClick={confirmar}>
            {salvando ? 'Registrando...' : 'Confirmar decisão'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Vigencia() {
  const [alertas, setAlertas] = useState([]);
  const [modalAlerta, setModalAlerta] = useState(null);
  const [destEmail, setDestEmail] = useState('gestor@isv.com.br\njuridico@isv.com.br');

  function carregar() {
    api.get('/alertas').then((res) => setAlertas(res.data));
  }

  useEffect(carregar, []);

  async function confirmarDecisao(contratoId, tipo, textoDocumento, novoValor, novoPrazo) {
    let novaVigenciaFim;
    if (tipo === 'RENOVACAO') {
      const d = new Date();
      d.setMonth(d.getMonth() + parseInt(novoPrazo || '12', 10));
      novaVigenciaFim = d.toISOString().split('T')[0];
    }
    await api.post(`/contratos/${contratoId}/aditivo`, {
      tipo,
      textoDocumento: textoDocumento || `Decisão: ${tipo}`,
      novaVigenciaFim,
      novoValor: novoValor ? parseFloat(String(novoValor).replace(',', '.')) : undefined,
    });
    setModalAlerta(null);
    carregar();
  }

  const vencidos = alertas.filter((a) => a.diasRestantes <= 0);
  const criticos = alertas.filter((a) => a.diasRestantes > 0 && a.diasRestantes <= 7);
  const atencao = alertas.filter((a) => a.diasRestantes > 7);

  // Histórico real de alertas enviados será preenchido quando o disparo
  // de e-mail estiver integrado (model AlertaLog ainda não existe).
  const historico = [];

  return (
    <>
      {alertas.length > 0 && (
        <Alert type="danger">
          <strong>{alertas.length} contrato{alertas.length > 1 ? 's' : ''} exige{alertas.length === 1 ? '' : 'm'} atenção.</strong>{' '}
          Clique em um contrato para definir renovação, encerramento ou substituição.
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          {vencidos.length > 0 && (
            <>
              <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Vencidos</div>
              {vencidos.map((a) => <VigCard key={a.contratoId} alerta={a} onClick={setModalAlerta} />)}
            </>
          )}

          {criticos.length > 0 && (
            <>
              <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mt-4 mb-2">Vencendo em até 7 dias</div>
              {criticos.map((a) => <VigCard key={a.contratoId} alerta={a} onClick={setModalAlerta} />)}
            </>
          )}

          {atencao.length > 0 && (
            <>
              <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mt-4 mb-2">Vencendo em 15–30 dias</div>
              {atencao.map((a) => <VigCard key={a.contratoId} alerta={a} onClick={setModalAlerta} />)}
            </>
          )}

          {alertas.length === 0 && (
            <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-8 text-center text-[12.5px] text-[#64748b]">
              Nenhum contrato próximo do vencimento.
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-5">
            <div className="text-[13px] font-semibold text-[#374151] mb-4">Configuração de alertas</div>
            <Alert type="info">Alertas enviados automaticamente por e-mail e no sistema.</Alert>
            <div className="mb-3.5">
              <label className="text-[12px] font-semibold text-[#374151] mb-2 block">Notificar com antecedência de</label>
              <div className="flex gap-4">
                {['30 dias', '15 dias', '7 dias'].map((d) => (
                  <label key={d} className="flex items-center gap-1.5 text-[12.5px] cursor-pointer">
                    <input type="checkbox" defaultChecked className="accent-[#2196F3]" /> {d}
                  </label>
                ))}
              </div>
            </div>
            <div className="mb-3.5">
              <label className="text-[12px] font-semibold text-[#374151] mb-1.5 block">Destinatários dos alertas</label>
              <textarea
                value={destEmail}
                onChange={(e) => setDestEmail(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[12.5px] text-[#1a2b42] outline-none resize-none"
              />
            </div>
            <Button onClick={() => alert('Configurações salvas (mock — persistência em produção)')} className="w-full">
              Salvar configurações
            </Button>
          </div>

          <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-5">
            <div className="text-[11px] font-bold text-[#94a3b8] uppercase tracking-wider mb-3">Histórico de alertas enviados</div>
            <div className="text-[12.5px] text-[#374151]">
              {historico.length === 0 ? (
                <p className="text-[12px] text-[#94a3b8]">Nenhum alerta enviado ainda.</p>
              ) : (
                historico.map((h, i) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-[#F1F5F9] last:border-0">
                    <span>🔔 {h.texto}</span>
                    <span className="text-[#94a3b8]">{h.data}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal alerta={modalAlerta} onClose={() => setModalAlerta(null)} onConfirm={confirmarDecisao} />
    </>
  );
}
