# Plano de Testes — Projeto QA Fullstack (Playwright & ServeRest)

## 1. Escopo

Este plano de testes cobre a validação automatizada da plataforma **ServeRest** em três camadas complementares:

- **API REST (`tests/api/`)**: validação funcional, regras de negócio, autorização/autenticação, integridade referencial e contratos JSON nos endpoints `/login`, `/usuarios`, `/produtos` e `/carrinhos`.
- **Web E2E (`tests/e2e/`)**: validação dos fluxos críticos da interface gráfica (`front.serverest.dev`) sob a ótica de usuário comprador e usuário administrador.
- **Híbrida API + UI (`tests/hybrid/`)**: aceleração de setup de estado via API com injeção de sessão no `localStorage` e auditoria ponta a ponta UI -> API.

Fora de escopo: testes de carga/estresse, segurança ofensiva (pentest) e compatibilidade com navegadores móveis legados.

---

## 2. Critérios de Entrada e Saída

### Critérios de Entrada
- Ambiente ServeRest acessível (`API_BASE_URL` e `WEB_BASE_URL` configurados no `.env` ou variáveis do CI).
- Dependências instaladas (`npm ci`) e navegadores Playwright (`chromium`, `firefox`) disponíveis.
- Tipagem TypeScript validada sem erros (`npm run typecheck`).

### Critérios de Saída
- 100% dos testes das suítes `api`, `e2e` e `hybrid` executados sem falhas bloqueantes.
- Zero uso de pausas estáticas (`waitForTimeout`) no código de automação.
- Relatório HTML (`playwright-report/`) gerado e publicado como artefato no CI.

---

## 3. Estratégia de Execução

- **Paralelismo e Atomicidade**: todos os testes operam de forma independente (`fullyParallel: true`), criando massa única via `@faker-js/faker` e API no `beforeEach` e removendo os registros no `afterEach`.
- **Cross-Browser**: os cenários Web E2E e Híbridos são executados nos motores **Chromium** e **Firefox**.
- **Evidências**: captura automática de *screenshot*, vídeo e *Trace Viewer* configurada com `retain-on-failure` / `only-on-failure`.
- **CI/CD**: pipeline no GitHub Actions inicializando o container Docker oficial `paulogoncalvesbh/serverest` antes da execução dos testes.

---

## 4. Matriz de Rastreabilidade

| Código | Camada | Descrição Resumida | Arquivo de Teste |
| :--- | :--- | :--- | :--- |
| **RF-API-01** | API | Login válido (`POST /login`) com retorno `200` e token Bearer | `tests/api/auth.spec.ts` |
| **RF-API-02** | API | Login com credenciais inválidas (`401 Unauthorized`) | `tests/api/auth.spec.ts` |
| **RF-API-03** | API | Login com payload vazio ou e-mail inválido (`400 Bad Request`) | `tests/api/auth.spec.ts` |
| **RF-API-04** | API | Cadastro de usuário admin e comum (`201 Created`) | `tests/api/users.spec.ts` |
| **RF-API-05** | API | Rejeição de e-mail duplicado (`400 Bad Request`) | `tests/api/users.spec.ts` |
| **RF-API-06** | API | Consulta de usuário por ID e validação de contrato (`200 OK`) | `tests/api/users.spec.ts` |
| **RF-API-07** | API | Atualização cadastral de usuário (`PUT /usuarios/{_id}`) | `tests/api/users.spec.ts` |
| **RF-API-08** | API | Exclusão de usuário sem carrinho ativo (`200 OK`) | `tests/api/users.spec.ts` |
| **RF-API-09** | API | Bloqueio de cadastro de produto sem token (`401 Unauthorized`) | `tests/api/products.spec.ts` |
| **RF-API-10** | API | Bloqueio de cadastro de produto com usuário comum (`403 Forbidden`) | `tests/api/products.spec.ts` |
| **RF-API-11** | API | CRUD completo de produto com token administrador | `tests/api/products.spec.ts` |
| **RF-API-12** | API | Criação de carrinho e decremento automático de estoque | `tests/api/carts.spec.ts` |
| **RF-API-13** | API | Cancelamento de compra e estorno de estoque | `tests/api/carts.spec.ts` |
| **RF-API-14** | API | Bloqueio de exclusão de usuário com carrinho ativo (`400 Bad Request`) | `tests/api/carts.spec.ts` |
| **RF-WEB-01** | E2E | Cadastro de usuário comprador e redirecionamento para `/home` | `tests/e2e/auth.spec.ts` |
| **RF-WEB-02** | E2E | Cadastro de administrador e acesso a `/admin/home` | `tests/e2e/auth.spec.ts` |
| **RF-WEB-03** | E2E | Alertas visuais no `/login` para campos vazios/inválidos | `tests/e2e/auth.spec.ts` |
| **RF-WEB-04** | E2E | Cadastro de produto no painel admin e exibição na listagem | `tests/e2e/admin-products.spec.ts` |
| **RF-WEB-05** | E2E | Exclusão de produto na tabela administrativa e remoção da UI | `tests/e2e/admin-products.spec.ts` |
| **RF-WEB-06** | E2E | Busca na loja (`/home`) e filtragem correta dos cards | `tests/e2e/shopping.spec.ts` |
| **RF-WEB-07** | E2E | Lista de compras: adicionar, incrementar, total e limpeza | `tests/e2e/shopping.spec.ts` |
| **RF-HIB-01** | Híbrido | Setup via API + injeção de token no `localStorage` sem login UI | `tests/hybrid/hybrid-admin.spec.ts` |
| **RF-HIB-02** | Híbrido | Cadastro via UI e auditoria de persistência via `GET /produtos` | `tests/hybrid/hybrid-admin.spec.ts` |
| **RNF-01** | Não Funcional | Relatório HTML + screenshot, vídeo e trace (`retain-on-failure`) | `playwright.config.ts` |
| **RNF-02** | Não Funcional | Execução Cross-Browser (Chromium e Firefox) | `playwright.config.ts` |
| **RNF-03** | Não Funcional | Pipeline GitHub Actions com Docker `paulogoncalvesbh/serverest` | `.github/workflows/playwright.yml` |
| **RNF-04** | Não Funcional | Proibição de `waitForTimeout`; uso exclusivo de esperas inteligentes | Todo o repositório |
