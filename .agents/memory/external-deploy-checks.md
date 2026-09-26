---
name: Deploy externo e lockfile
description: Verificações de portabilidade que builds locais não detectam em um monorepo pnpm.
---

Ao preparar implantação externa, valide o lockfile com instalação congelada além de executar o build. Se houver um adaptador Node antes do Express, use a interface de resposta Node até a requisição entrar no Express.

**Why:** Um build local passou usando dependências já instaladas, mas a instalação congelada descobriu dependências ausentes no lockfile. Um teste de rota também revelou que o objeto de resposta entregue diretamente ao adaptador não tinha os métodos adicionados pelo Express.

**How to apply:** Depois de alterar manifestos ou roteamento serverless, confirme instalação congelada em ambiente equivalente ao CI e teste tanto a rota pública quanto a rejeição de acesso sem login pelo adaptador.