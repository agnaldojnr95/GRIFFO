---
name: Codegen e tipos globais
description: Cuidado com colisões de tipos globais e bibliotecas DOM após gerar o cliente OpenAPI.
---

Evite nomes de componentes OpenAPI iguais a tipos utilitários nativos de TypeScript, como `Record`.

**Why:** A geração importa o componente com seu nome para o escopo do cliente e ele pode sombrear o tipo genérico nativo; o código gerado também requer as definições de iteradores DOM para `Headers.entries`.

**How to apply:** Ao ampliar contratos, prefira nomes de domínio distintos e confirme que o projeto de TypeScript do cliente inclui as bibliotecas DOM necessárias antes de investigar os arquivos gerados.