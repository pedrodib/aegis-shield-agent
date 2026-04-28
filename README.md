# Aegis Shield

> **Autonomous vulnerability auditor & upgrade planner** — Detects npm vulnerabilities, analyzes breaking changes, and generates safe upgrade plans with AI.

[![Node.js](https://img.shields.io/badge/Node.js-20+-green?logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![NestJS](https://img.shields.io/badge/NestJS-10.4-red?logo=nestjs&logoColor=white)](https://nestjs.com)
[![LangGraph](https://img.shields.io/badge/LangGraph-Agent-purple?logo=openai&logoColor=white)](https://langchain-ai.github.io/langgraphjs)
[![License](https://img.shields.io/badge/License-MIT-yellow)](./LICENSE)
[![Status](https://img.shields.io/badge/Status-Active-brightgreen)](https://github.com/pedrodib/aegis-shield)

---

## 🎯 O Que é?

Aegis Shield é um **agente autônomo de linha de comando** que audita vulnerabilidades de dependências Node.js usando `npm audit`, consulta changelogs via **GitHub MCP**, e usa **LLMs (Gemini)** para prever **breaking changes** e gerar planos de upgrade seguros e priorizados.

### Por que usar?

- **Vulnerabilidades detectadas automaticamente** → `npm audit` integrado
- **Breaking changes identificados** → Análise de changelog com IA
- **Planos gerados inteligentemente** → Priorização por severidade + risco de quebra
- **Suporte multilíngue** → Gera documentos em português, inglês, etc.
- **Foco em segurança** → Considera CVSS, severidade e impacto no código
- **Sem surpresas** → Você sabe exatamente o que esperar antes de fazer upgrade

---

## ⚡ Quick Start

### Pré-requisitos

- **Node.js** 20+ ([download](https://nodejs.org))
- **npm** 10+ (incluído com Node.js)
- **GEMINI_API_KEY** (Google AI Studio: https://aistudio.google.com)
- **GITHUB_TOKEN** (Personal Access Token com escopo `repo:read`)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/pedrodib/aegis-shield.git
cd aegis-shield

# Instale as dependências
npm install

# Build
npm run build

# Configure as variáveis de ambiente
cp .env.example .env
# edite .env e adicione:
# GEMINI_API_KEY=sk-...
# GITHUB_TOKEN=ghp_...
```

### Teste com o Exemplo Incluído

```bash
# Dentro da pasta `example/` há um projeto com dependências vulneráveis

cd example
npm install

# Volte para a raiz
cd ..

# Audit
npx aegis audit example/
```

**Esperado:** Relatório no terminal + arquivos gerados em `example/ai/aegis-shield/`

---

## 📖 Uso

### Comando Básico

```bash
aegis audit /caminho/para/seu/projeto
```

### Opções

```bash
# Usar o projeto atual (sem especificar path)
aegis audit

# Só severidade crítica
aegis audit . --severity critical

# Saída em JSON (útil para CI/CD)
aegis audit . --json

# Em português
aegis audit . --lang pt-BR

# Sem escrever arquivos (dry-run)
aegis audit . --no-write

# Sem análise LLM (rápido, apenas npm audit)
aegis audit . --no-llm
```

### Exemplo de Saída

```
Aegis Shield  2026-04-28T21:00:00.000Z
Project: /meu-projeto

⚠  5 vulnerable package(s) found.  5 plan(s) generated.

📁 Files generated:
   /meu-projeto/ai/aegis-shield/
   ├─ SUMMARY.md   ← start here
   └─ plans/
      └─ lodash.md
      └─ axios.md
      ...

💡 Next step:
   Attach the files above as context in your AI assistant.
   Then send:

   "Follow the Aegis Shield upgrade plan to fix the vulnerabilities.
    Start with SUMMARY.md to see the recommended order."
```

### Entendendo a Saída

**`SUMMARY.md`** — Tabela ordenada por prioridade:
- Severity + CVSS + Breaking Risk score
- Links para planos individuais
- Metodologia de pontuação explicada

**`plans/<package>.md`** — Plano detalhado por pacote:
- Overview (versão atual → alvo, severidade, CVSS)
- Breaking changes identificadas
- Passos para upgrade
- Rollback hint
- Arquivos afetados

---

## 🔧 Desenvolvimento

### Estrutura

```
src/
├── audit/              # npm audit wrapper + parser
├── github/             # GitHub MCP client + changelog parser
├── agent/              # LangGraph + Gemini prompts
├── cli/                # Commands + renderers
└── common/             # Interfaces, config, errors
```

### Build & Test

```bash
# Type-check
npx tsc --noEmit

# Testes
npm test

# Watch
npm run start:dev
```

---

## 🌍 Linguagens Suportadas

Gera arquivos `.md` em qualquer idioma via:

```bash
aegis audit . --lang pt-BR   # Português (Brasil)
aegis audit . --lang en      # Inglês
aegis audit . --lang es      # Espanhol (facilmente extensível)
```

Ou via `.env`:

```env
AEGIS_LANG=pt-BR
```

---

## 🛠 Tecnologias

| Tecnologia | Uso |
|---|---|
| **NestJS** | Framework, DI, HTTP client |
| **LangGraph** | Orquestração de agente (grafo de estados) |
| **Gemini** | LLM para análise de breaking changes |
| **GitHub MCP** | Busca de changelogs via protocolo aberto |
| **TypeScript** | Tipagem forte, escalabilidade |
| **Jest** | Testes unitários & e2e |

---

## 📝 Licença

MIT — Veja [LICENSE](./LICENSE) para detalhes.

Resumo: Use, modifique e distribua livremente. Mantém-se "como está", sem garantias.

---

## 👤 Autor

**Pedro Henrique** — [@pedrodib](https://github.com/pedrodib)

---

## 🤝 Contribuições

Pull requests são bem-vindos! Faça fork, crie uma branch (`git checkout -b feature/foo`), commite (`git commit -am 'Add foo'`) e abra um PR.

---

## 📚 Referências

- [npm audit docs](https://docs.npmjs.com/cli/audit)
- [GitHub MCP Spec](https://modelcontextprotocol.io)
- [LangGraph Docs](https://langchain-ai.github.io/langgraphjs)
- [Gemini API](https://ai.google.dev)
- [Semantic Versioning](https://semver.org)

---

Made with ❤️ for safer npm ecosystems.
