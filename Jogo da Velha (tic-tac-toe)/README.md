# NEXUS TIC-TAC-TOE

Jogo da velha para dois jogadores, feito com HTML5, CSS3 e JavaScript puro. A interface combina tema dark, detalhes neon, glassmorphism e layout responsivo com placar, histórico e efeitos sonoros opcionais.

## Executar

Abra `index.html` em um navegador moderno. Não há dependências, etapa de compilação ou servidor obrigatório. A fonte Orbitron e a fonte Rajdhani são carregadas do Google Fonts; sem conexão, o navegador usa fontes substitutas.

## Como jogar

1. Informe os nomes dos jogadores e selecione **Atualizar jogadores**.
2. O jogador X começa; depois, as jogadas alternam automaticamente.
3. Use **Reiniciar partida** para limpar o tabuleiro sem alterar os jogadores, placar ou histórico.
4. Use **Nova partida** para começar outra rodada com os mesmos jogadores.
5. Ative **Efeitos sonoros** se quiser ouvir os sons das jogadas.

Vitórias, empates e as últimas oito partidas ficam salvos no `localStorage` deste navegador. O placar de vitórias é associado ao nome do jogador.

## Estrutura

```text
nexus-tic-tac-toe/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```
