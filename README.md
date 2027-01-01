<div align="center">
  <img src="packages/desktop/icons/prod/icon.png" width="144" alt="Rimuru em pixel art" />

# Azure Code

Assistente de programação com interface desktop e linha de comando.
</div>

O Azure Code permite abrir projetos locais, conversar sobre o código e acompanhar alterações nos arquivos. Você pode conectar seu provedor de IA ou usar um modelo local. A disponibilidade e os limites de uso dependem do provedor escolhido.

## Aparência e instalação

O tema **Azure Pixel** combina fundo preto, títulos pixelados e detalhes em verde-menta. No menu de temas da barra superior, você pode voltar ao **Azure Coral** ou escolher outra paleta. A fonte dos títulos não altera as fontes do editor nem do terminal.

O mascote **Rimuru** acompanha o campo de mensagem. Ele descansa quando o campo perde o foco, sorri quando você escreve e muda de expressão durante a resposta. As animações respeitam a preferência de movimento reduzido.

Salve seu trabalho antes de atualizar. O instalador fecha o Azure Code e o serviço local da instalação selecionada e verifica se os arquivos foram liberados. No Windows x64, abra `AzureCode-Setup.exe` para escolher a pasta e o atalho. Por padrão, o assistente instala o aplicativo só para o usuário atual. A opção `/ALLUSERS` abre o instalador avançado do Inno Setup. Os modos `/SILENT` e `/VERYSILENT` continuam disponíveis para automação.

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

O Azure Code é um projeto independente baseado no [LarpCode](https://github.com/Tazmyan/LarpCode), que deriva do [OpenCode](https://github.com/anomalyco/opencode). O aplicativo e o assistente de instalação usam o ícone de Rimuru em pixel art.

[Licença MIT](LICENSE) · [Atribuições e componentes de terceiros](THIRD_PARTY_NOTICES.md)
