# Relatório de Inconsistência (Bug Report) — Modelo Estruturado

| Campo | Detalhes |
| :--- | :--- |
| **ID** | `BUG-001` |
| **Título** | Exemplo: Divergência de `data-testid` no botão de cadastro de produtos (`/admin/cadastrarprodutos`) |
| **Severidade** | Baixa (Cosmético / Manutenibilidade de Automação) |
| **Prioridade** | Média |
| **Módulo / Rota** | Painel Administrativo — `/admin/cadastrarprodutos` |
| **Ambiente** | Web: `https://front.serverest.dev` \| Navegadores: Chromium / Firefox |

---

## Passos para Reprodução

1. Autenticar-se como usuário administrador na aplicação ServeRest.
2. Acessar a rota `/admin/cadastrarprodutos`.
3. Inspecionar o atributo `data-testid` do botão de submissão do formulário ("Cadastrar").

---

## Resultado Atual vs. Resultado Esperado

- **Resultado Atual:** O botão de envio possui o atributo `data-testid="cadastarProdutos"` (erro de digitação em "cadastar").
- **Resultado Esperado:** O botão deveria seguir o padrão semântico da aplicação com `data-testid="cadastrarProdutos"`.

---

## Evidência Anexada

- **Trace / Screenshot:** `test-results/<spec-name>/trace.zip` (gerado automaticamente pelo Playwright quando `retain-on-failure` é acionado).
- **Mitigação na Automação:** O Page Object [`AdminProductCreatePage.ts`](../pages/AdminProductCreatePage.ts) utiliza seletor resiliente `.or()` contemplando ambas as grafias.
