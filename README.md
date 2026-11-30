# Playwright QA Fullstack — ServeRest

[![Playwright Tests (ServeRest CI)](https://github.com/FoxTz-hub/playwright/actions/workflows/playwright.yml/badge.svg)](https://github.com/FoxTz-hub/playwright/actions/workflows/playwright.yml)

Projeto de portfólio em Engenharia de Qualidade de Software demonstrando automação completa de testes **API REST**, **Web E2E** e **Híbridos (API + UI)** utilizando **Playwright** e **TypeScript** contra a plataforma **ServeRest** (`serverest.dev` e `front.serverest.dev`).

---

## Arquitetura e Padrões Aplicados

- **Page Object Model (POM)** em [`pages/`](pages/): encapsulamento de seletores e interações de tela, mantendo as asserções nos arquivos de teste.
- **Service / API Client Pattern** em [`services/`](services/): abstração dos endpoints REST (`/login`, `/usuarios`, `/produtos`, `/carrinhos`) com tipagem estática em [`types/serverest.types.ts`](types/serverest.types.ts).
- **Massa de Dados Dinâmica** em [`utils/dataFactory.ts`](utils/dataFactory.ts): geração de usuários e produtos únicos por execução com `@faker-js/faker`.
- **Atomicidade e Paralelismo**: cada caso de teste cria sua própria massa via API e realiza limpeza em `afterEach`.
- **Sincronização Inteligente**: zero uso de `waitForTimeout`; apenas esperas baseadas em visibilidade de elementos e respostas HTTP.
- **Cross-Browser & Evidências**: execução E2E/Híbrida em **Chromium** e **Firefox**, com relatório HTML nativo, *screenshot*, vídeo e *Trace Viewer* configurados em `retain-on-failure`.

---

## Estrutura de Diretórios

```text
.
├── .github/workflows/
│   └── playwright.yml          # Pipeline CI/CD com Docker (paulogoncalvesbh/serverest)
├── docs/
│   ├── test-plan.md            # Plano de Testes e Matriz de Rastreabilidade
│   └── bug-report-sample.md    # Modelo de Relatório de Inconsistência
├── pages/                      # Page Objects (POM)
├── services/                   # API Clients (Service Pattern)
├── types/                      # Contratos TypeScript da API ServeRest
├── utils/                      # Fábrica de dados (@faker-js/faker) e helpers de API
├── tests/
│   ├── api/                    # Suíte REST (RF-API-01 a RF-API-14)
│   ├── e2e/                    # Suíte Web E2E (RF-WEB-01 a RF-WEB-07)
│   └── hybrid/                 # Suíte Híbrida API + UI (RF-HIB-01 e RF-HIB-02)
├── .env.example                # Modelo de variáveis de ambiente
├── playwright.config.ts        # Configuração de projetos, reporters e evidências
└── package.json
```

---

## Guia de Execução Local

### Pré-requisitos
- **Node.js** 18+ (recomendado 20 LTS)
- **npm** 9+

### Instalação

```bash
git clone https://github.com/FoxTz-hub/playwright.git
cd playwright
npm install
npx playwright install --with-deps chromium firefox
cp .env.example .env
```

### Comandos Disponíveis

```bash
# Executar toda a suíte (API + E2E + Híbridos)
npm test

# Executar apenas testes de API
npm run test:api

# Executar apenas testes Web E2E (Chromium e Firefox)
npm run test:e2e

# Executar apenas testes Híbridos (API + UI)
npm run test:hybrid

# Validar tipagem TypeScript
npm run typecheck

# Abrir relatório HTML após a execução
npm run report
```

---

## Demonstração da Suíte em Execução

> *Espaço reservado para GIF demonstrativo da execução da suíte Playwright (`docs/assets/demo.gif`) após a primeira execução local/CI.*
