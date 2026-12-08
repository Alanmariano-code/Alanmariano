# Football Squad Manager

Aplicação web responsiva para cadastrar jogadores, organizar o elenco e montar uma escalação de futebol. Construída com HTML5, CSS3 e JavaScript puro, sem frameworks.

## Como executar

Abra `index.html` em um navegador moderno. Não é necessário instalar dependências nem iniciar um servidor. As alterações ficam salvas no `localStorage` do navegador e permanecem disponíveis após atualizar a página.

## Funcionalidades

- Elenco inicial de 22 jogadores famosos, integrado aos dados locais sem duplicar atletas já cadastrados.
- Cards com fotos individuais, bandeiras, camisa, posição, status, animação e perfil detalhado.
- Pesquisa por nome/nacionalidade e filtro por posição.
- Cadastro, edição e exclusão de jogadores, com foto opcional.
- Validação de campos e números de camisa únicos para jogadores cadastrados; os números repetidos do elenco inicial são mantidos.
- Indicadores de jogadores titulares e disponíveis.
- Escalação de até 11 atletas, com substituições e remoção de titulares.
- Formações 4-3-3, 4-4-2, 4-2-3-1, 3-5-2 e 4-1-4-1.
- Persistência local de jogadores, escalação e formação.
- Layout responsivo com notificações e validação acessível.

## Estrutura

```text
football-squad-manager/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    └── images/
        └── players/
            ├── *.jpg
            └── sources.json
```

As 22 fotografias do elenco inicial são arquivos locais obtidos no Wikimedia Commons. O arquivo `assets/images/players/sources.json` registra, para cada imagem, a página de origem, autoria e licença. A idade dos jogadores vivos está referenciada a 7 de dezembro de 2026; Pelé e Diego Maradona aparecem com a idade que tinham ao falecer.

No cadastro, o campo de foto aceita URLs HTTP/HTTPS ou caminhos de imagem dentro de `assets/images/players/`. Se uma foto não carregar, o card mantém as iniciais do jogador como alternativa visual.
