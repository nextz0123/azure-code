<div align="center">
  <img src="packages/desktop/icons/prod/icon.png" width="144" alt="Emblema geométrico coral do Azure Code" />

# Azure Code

Assistente de programação com interface desktop e linha de comando.
</div>

O Azure Code permite abrir projetos locais, conversar sobre o código e acompanhar alterações nos arquivos. Você pode conectar seu provedor de IA ou usar um modelo local. A disponibilidade e os limites de uso dependem do provedor escolhido.

## Executar em desenvolvimento

Instale o [Bun](https://bun.sh/) na versão indicada em [package.json](package.json). Na raiz do projeto, instale as dependências e inicie o aplicativo.

```sh
bun install --frozen-lockfile
bun run --cwd packages/desktop dev
```

Para iniciar a interface de terminal, use `bun run dev`. O comando instalado da CLI continua sendo `larpcode` para manter a compatibilidade com os scripts existentes.

## Versões e suporte

O aplicativo desktop usa um perfil próprio. As atualizações automáticas do desktop permanecem desativadas até a publicação de um canal de atualização do Azure Code.

[Guia do desktop](packages/desktop/README.md) · [Versões](https://github.com/nextz0123/azure-code/releases) · [Relatar um problema](https://github.com/nextz0123/azure-code/issues)

## Créditos e licença

O Azure Code é um projeto independente baseado no [LarpCode](https://github.com/Tazmyan/LarpCode), que deriva do [OpenCode](https://github.com/anomalyco/opencode). A identidade visual usa um emblema geométrico coral próprio.

[Licença MIT](LICENSE) · [Atribuições e componentes de terceiros](THIRD_PARTY_NOTICES.md)
