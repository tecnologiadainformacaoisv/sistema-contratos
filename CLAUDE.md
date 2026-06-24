# Sistema de Gestão de Contratos — ISV

> Arquivo de contexto para Claude Code. Leia este arquivo inteiro antes de qualquer tarefa.

---

## Visão geral do projeto

Sistema web para criação, gestão e controle de contratos administrativos do **Instituto São Vicente (ISV)**, organização de saúde com unidades em Fortaleza, Caucaia, Maracanaú, Sobral e outros municípios do Ceará.

**Objetivo:** automatizar o ciclo completo de contratos de prestadores de serviço — do cadastro até o encerramento — eliminando controle manual em planilhas.

**Stack definida:** a definir pelo desenvolvedor. O backend de geração de documentos e análise documental será alimentado pela **API da Anthropic (Claude)**. O protótipo visual de referência está em `prototype/sistema_contratos.html`.

---

## Fluxo do sistema — 10 etapas

### Etapa 1 — Cadastro do prestador
- **Responsável:** assistente administrativo
- **Ação:** preenche formulário com dados do prestador
- **Dados obrigatórios:**
  - Razão social, CNPJ, inscrição estadual
  - Representante legal (nome, CPF, cargo)
  - Município e unidade favorecida
  - Objeto do contrato
  - Valor mensal e vigência inicial
  - Dados bancários (banco, agência, conta, PIX)
- **Documentos obrigatórios a anexar:**
  - Cartão CNPJ
  - Contrato social
  - Documentos do representante legal
  - **Certidões negativas** — ⚠️ quantidade a confirmar: proposta diz 5, fluxo operacional não especifica
  - 3 cotações/orçamentos válidos (ver regras abaixo)
- **Regras das cotações:**
  - Objetivo claro
  - Unidade favorecida identificada
  - Validade mínima de 60 dias
  - Valores mensais e anuais especificados

---

### Etapa 2 — Análise documental
- **Responsável:** sistema (automático)
- **Ação:** valida integridade, validade e conformidade de todos os documentos
- **Saídas possíveis:**
  - ✅ Documentação ok → avança para etapa 3
  - ❌ Pendência encontrada → notifica prestador, processo retorna para correção

---

### Etapa 3 — Geração automática do contrato
- **Responsável:** sistema (automático via Claude API)
- **Ação:** gera minuta contratual a partir de modelos pré-cadastrados
- **Regras:**
  - Cláusulas fixas: mantidas conforme modelo institucional (não editáveis)
  - Cláusulas variáveis: preenchidas automaticamente com dados do prestador, objeto, valores, prazos
- **Pré-requisito crítico:** modelos de contrato precisam ser cadastrados e validados juridicamente antes da implantação

---

### Etapa 4 — Aprovação pelo gestor
- **Responsável:** gestor da área contratual
- **Ação:** recebe a minuta, analisa, aprova ou edita
- **Requisito:** todas as aprovações registradas em histórico eletrônico para auditoria

---

### Etapa 5 — Conversão para PDF
- **Responsável:** sistema (automático)
- **Ação:** após aprovação, converte contrato para PDF

---

### Etapa 6 — Assinatura digital
- **Responsável:** partes envolvidas (gestor ISV + representante do prestador + testemunhas)
- **Ação:** contrato enviado para assinatura digital
- **Registro:** sistema registra data, horário e identidade de cada signatário
- **⚠️ Decisão pendente:** ferramenta de assinatura digital não definida (opções: DocuSign, D4Sign, Gov.br, etc.)

---

### Etapa 7 — Arquivamento automático
- **Responsável:** sistema (automático)
- **Ação:** contrato assinado arquivado em repositório eletrônico seguro
- **Requisitos:** controle de versões, mecanismo de busca avançada

---

### Etapa 8 — Monitoramento de vigência
- **Responsável:** sistema (automático)
- **Ação:** monitora continuamente prazos de todos os contratos e aditivos
- **Alertas automáticos:** 30 dias, 15 dias e 7 dias antes do vencimento
  - ⚠️ Nota: fluxo operacional menciona só 30 dias; proposta institucional especifica 30/15/7. **Adotar os 3 alertas.**
- **Destinatários:** gestor responsável + jurídico (configurável)

---

### Etapa 9 — Decisão de renovação ou encerramento
- **Responsável:** gestor contratual
- **Ação:** ao receber alerta, define encaminhamento. Três caminhos:
  1. **Renovação** → sistema gera termo aditivo automaticamente com novo prazo/valor → segue para assinatura digital → arquivamento
  2. **Encerramento** → sistema gera termo de distrato → coleta assinaturas → arquivamento; prestador recebe cópia
  3. **Substituição** → encerra contrato atual e inicia novo ciclo de cadastro (retorna à etapa 1)
  - ⚠️ Fluxo de substituição não detalhado nos documentos originais. Confirmar com gestor.

---

### Etapa 10 — Relatórios e dashboards
- **Responsável:** sistema (consumido por gestores)
- **Indicadores obrigatórios:**
  - Contratos ativos, vencidos, próximos do vencimento
  - Valores contratados vs. executados
  - Histórico de aditivos por contrato
  - Filtros por: município, unidade, fornecedor, gestor responsável
- **Prioridade para MVP:**
  1. Status dos contratos (semáforo ativo/vencido/a vencer) — alta
  2. Alertas de vencimento por prazo — alta
  3. Valores contratados por unidade — média
  4. Histórico de aditivos — média
  5. Filtros por município e gestor — baixa (segunda versão)

---

## Atores e perfis do sistema

| Perfil | Responsabilidades | Etapas |
|---|---|---|
| Assistente administrativo | Preenche formulários, anexa documentos | 1 |
| Sistema (automação) | Valida docs, gera contratos/aditivos/distratos, arquiva, monitora, alerta | 2, 3, 5, 7, 8, 9 |
| Gestor contratual | Aprova/edita minutas, decide renovação/encerramento, consulta dashboards | 4, 8, 9, 10 |
| Prestador (externo) | Fornece documentos, assina contratos/aditivos/distratos | 1, 2, 6, 9 |

---

## Decisões técnicas pendentes (resolver antes de implementar)

| # | Decisão | Impacto |
|---|---|---|
| 1 | Quantidade exata de certidões negativas exigidas | Formulário de cadastro (etapa 1) |
| 2 | Ferramenta de assinatura digital | Integração técnica inteira (etapa 6) |
| 3 | Modelos de contrato com cláusulas mapeadas | Geração automática (etapa 3) |
| 4 | Fluxo detalhado de substituição contratual | Lógica da etapa 9 |
| 5 | Prioridade dos indicadores do dashboard para MVP | Escopo do relatório (etapa 10) |

---

## Integração com Claude API

O sistema usará a API da Anthropic nas seguintes funções:

### Geração de minuta contratual (etapa 3)
```
POST /v1/messages
model: claude-sonnet-4-6

System: Você é um sistema jurídico-administrativo que gera minutas de contratos
        institucionais. Use exclusivamente os modelos fornecidos. Mantenha cláusulas
        fixas intactas. Preencha apenas as cláusulas variáveis com os dados fornecidos.
        Responda apenas com o texto do contrato, sem explicações adicionais.

User: [dados do prestador em JSON] + [modelo de contrato selecionado]
```

### Análise documental (etapa 2)
```
POST /v1/messages
model: claude-sonnet-4-6

System: Você é um validador de documentos administrativos. Analise os documentos
        fornecidos e retorne APENAS um JSON com: { valido: boolean, pendencias: string[],
        documentos_verificados: { nome: string, status: "ok"|"vencido"|"ausente"|"incompleto" }[] }

User: [lista de documentos com metadados de validade]
```

### Referência da API
- Endpoint: `https://api.anthropic.com/v1/messages`
- Modelo: `claude-sonnet-4-6`
- Docs: https://docs.claude.com/en/api/overview

---

## Estrutura de arquivos sugerida

```
/
├── CLAUDE.md                     ← este arquivo
├── prototype/
│   └── sistema_contratos.html    ← protótipo visual de referência (não editar)
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Cadastro.jsx
│   │   │   ├── AnaliseDocumental.jsx
│   │   │   ├── GeracaoContrato.jsx
│   │   │   ├── Assinatura.jsx
│   │   │   ├── Vigencia.jsx
│   │   │   └── Relatorios.jsx
│   │   └── components/
├── backend/
│   ├── routes/
│   │   ├── prestadores.js
│   │   ├── contratos.js
│   │   ├── documentos.js
│   │   └── alertas.js
│   ├── services/
│   │   ├── claude.js             ← integração com API Anthropic
│   │   ├── assinatura.js         ← integração com ferramenta de assinatura
│   │   └── arquivamento.js
│   └── models/
│       ├── Prestador.js
│       ├── Contrato.js
│       ├── Documento.js
│       └── Aditivo.js
└── docs/
    ├── PROPOSTA_DE_FLUXO.pdf     ← documento original
    └── Fluxo_do_Processo.pdf     ← documento original
```

---

## Padrões de desenvolvimento

- Sempre perguntar antes de alterar lógica de negócio das etapas
- Nunca modificar cláusulas fixas dos modelos de contrato
- Toda decisão do gestor (aprovação, renovação, encerramento) deve ser registrada em log com timestamp e usuário
- Dados sensíveis de prestadores (CNPJ, dados bancários) devem ser criptografados em repouso
- LGPD: dados de prestadores não devem ser usados para fins além do contratual

---

## Contexto organizacional

- **Organização:** Instituto São Vicente (ISV)
- **Setor responsável:** Administrativo/Contratual
- **Municípios atendidos:** Fortaleza, Caucaia, Maracanaú, Sobral e outros
- **Volume estimado:** ~142 contratos ativos, ~8 novos/mês
- **Responsável de TI:** Henrique (TI — ISV)

---

## Referências

- Protótipo visual navegável: `prototype/sistema_contratos.html`
- Documentos originais de especificação: `docs/`
- Suporte Anthropic API: https://docs.claude.com
