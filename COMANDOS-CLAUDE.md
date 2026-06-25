# Comandos e Agentes — Claude Code

Referência rápida dos comandos customizados e agentes disponíveis neste ambiente de desenvolvimento.

---

## O que são

**Slash commands** (`/comando`) são instruções pré-programadas que o Claude executa ao serem invocados no chat. Ficam armazenados como arquivos `.md` em:

- `~/.claude/commands/` — disponíveis em **todos os projetos** do desenvolvedor
- `.claude/commands/` (raiz do projeto) — disponíveis só **neste projeto**

**Agentes** (`@agente`) são perfis especializados do Claude com ferramentas e instruções específicas. Ficam em `~/.claude/agents/`.

---

## Comandos disponíveis

### `/atualizar`

Faz o ciclo completo de versionamento: **add → commit → push**.

```
/atualizar
/atualizar fix: descrição do que foi corrigido
/atualizar feat: nova funcionalidade X
```

**O que faz:**
1. Roda `git status` e identifica arquivos relevantes
2. Faz `git add` nos arquivos pertinentes (nunca adiciona binários, logs ou builds)
3. Gera mensagem de commit no padrão **Conventional Commits** — usa o argumento passado como base, ou analisa as mudanças e gera automaticamente
4. Executa `git push` (configura upstream se necessário)
5. **Pergunta antes** de fazer merge para `main` se estiver em outra branch

**Conventional Commits — prefixos usados:**

| Prefixo | Quando usar |
|---|---|
| `feat:` | Nova funcionalidade |
| `fix:` | Correção de bug |
| `chore:` | Configuração, dependências, estrutura |
| `docs:` | Documentação |
| `refactor:` | Refatoração sem mudança de comportamento |

---

### `/encerrar`

Processo completo de **encerramento da sessão de desenvolvimento**.

```
/encerrar
```

**O que faz:**

1. **Limpa pendências do git** — verifica `git status`, commita arquivos relevantes não commitados, confirma repositório limpo
2. **Revisão técnica** — aciona o agente `revisor` para analisar o diff da sessão e retornar issues classificados por severidade
3. **Resumo executivo do dia** — com base no `git log`, entrega:
   - O que foi feito (funcionalidades e correções)
   - Estado atual (versão, branch, tag)
   - Pendências técnicas encontradas pelo revisor
   - Próximos passos sugeridos

---

## Agente disponível

### `revisor`

Agente de revisão de código acionado automaticamente pelo `/encerrar` ou manualmente pelo `/code-review`.

**O que faz:**
1. Roda `git diff` para ver as mudanças
2. Foca nos arquivos modificados
3. Classifica os achados em:
   - 🔴 **Crítico** — bugs, falhas de segurança, comportamento incorreto
   - 🟡 **Aviso** — código frágil, edge cases não tratados
   - 💡 **Sugestão** — melhorias de legibilidade, simplificação
4. Retorna um relatório estruturado com `summary` e `issues`

---

## Onde ficam os arquivos

```
~/.claude/
├── agents/
│   └── revisor.md          ← definição do agente revisor
└── commands/
    ├── atualizar.md        ← comando /atualizar
    └── encerrar.md         ← comando /encerrar
```

> Para editar um comando, abra o arquivo `.md` correspondente e altere as instruções.
> O VS Code precisa ser recarregado (`Ctrl+Shift+P` → `Reload Window`) para reconhecer comandos novos ou editados.

---

## Versionamento do projeto

Este projeto segue **Semantic Versioning** (`MAJOR.MINOR.PATCH`):

| Versão | Significado |
|---|---|
| `MAJOR` | 0 enquanto pré-produção |
| `MINOR` | Nova etapa do fluxo implementada |
| `PATCH` | Correções e ajustes |

Versão atual: **v0.2.0**
