# DIEsh · atualizações

Versões do programa DIEsh (Mega Matte) para a atualização automática.

- Cada versão é uma release com a tag `diesh-vX.Y`: o pacote `diesh-vX.Y.tar.gz` e o manifesto `diesh-vX.Y.json`
  (com o sha256 do pacote e as novidades). Quando a versão pedir um programa novo, o instalador completo
  `Instalar-DIEsh-vX.Y.exe` vai anexado à release.
- **Só o programa.** Nada de dados da empresa, vendas, fichas técnicas, custos, senhas, logins ou chaves: tudo isso
  fica no computador onde o DIEsh está instalado.
- O DIEsh instalado só baixa daqui (sem login) e confere o sha256 antes de instalar.

## Como uma versão é publicada

1. O pacote é montado e conferido fora daqui (`desktop/montar-base.sh` e `desktop/conferir-pacote.mjs`, que recusa
   qualquer arquivo de dados, dado da empresa embutido, senha ou token).
2. `desktop/publicar-release.sh` envia `diesh-vX.Y.tar.gz` e `diesh-vX.Y.json` para a pasta `versoes/` deste
   repositório.
3. O GitHub Actions (`.github/workflows/publicar.yml`) confere de novo (sha256, estrutura e `.github/conferir.mjs`)
   e cria a release `diesh-vX.Y`. Manifesto com `"teste": true` vira pré-lançamento.
