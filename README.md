# Loading

O campo `loading.model` do tema escolhe o layout:

| Modelo | Layout                                                           |
| ------ | ---------------------------------------------------------------- |
| 1      | Controles no rodapé                                              |
| 2      | Redes no topo e controles compactos                              |
| 3      | Minimalista, vídeo em destaque e progresso fino no rodapé        |
| 4      | Redes no topo, player fixo à esquerda e progresso fino no rodapé |

Exemplo de configuração no tema entregue ao loading:

```json
{
  "loading": {
    "model": 4,
    "mode": "dark",
    "progress": true,
    "logo": "https://seu-cdn/logo.png"
  }
}
```

`logo` é opcional no modelo 4. Quando configurada, aparece no canto superior direito; o centro fica livre para o vídeo. `progress: false` oculta todo o bloco de progresso. Os modelos novos usam os mesmos dados de playlist, atalhos e redes existentes; listas vazias ocultam os respectivos controles.

## Prévia

Execute `pnpm dev` e abra `/?model=3` ou `/?model=4`.
Use `&progress=false` para conferir sem barra. No console, `nui.model(4)` troca o layout e `nui.loadProgress(0.5)` simula 50%.

## Integração

Os eventos e dados existentes permanecem: `nuiHandoverData` na inicialização e `loadProgress` com `loadFraction` entre 0 e 1. Nenhum callback Lua novo é necessário. O percentual 100% indica finalização do carregamento e não promete que a entrada no servidor já ocorreu.

`pnpm build` gera a interface em `../web` quando essa pasta existe; em um checkout independente, gera `dist`. O mock é exclusivo de desenvolvimento.

## Player de música

O player só inicia automaticamente quando `autoplay` está ativo. O ícone de volume alterna entre silenciar e restaurar o último volume; o nível fica salvo neste navegador. O volume também aceita setas (passos de 5%), Home e End. Os botões aceitam Tab, Enter e Espaço.

Falhas de carregamento tentam as outras faixas uma vez por ciclo. Após 15 segundos sem carregar, uma faixa também é considerada indisponível. Se todas falharem, o player apresenta uma mensagem e permite tentar novamente pelo botão de reprodução. Bloqueios de reprodução aguardam uma nova interação do usuário.

No mock, `&audioError=all` simula arquivos indisponíveis e `&audioError=first` invalida apenas a primeira faixa. `&autoplay=false` permite verificar que o player permanece pausado.
