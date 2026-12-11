# Nexus Calculator

Uma calculadora web responsiva com visual premium, operações essenciais e histórico persistente. O projeto foi desenvolvido sem frameworks e sem bibliotecas de cálculo.

## Funcionalidades

- Adição, subtração, multiplicação e divisão.
- Porcentagem contextual, números decimais e inversão de sinal.
- Limpar tudo, apagar o último dígito e encadear operações.
- Suporte ao teclado: números, `+`, `-`, `*`, `/`, `%`, `Enter`, `Backspace` e `Esc`.
- Tratamento de divisão por zero e de resultados fora do intervalo numérico.
- Histórico dos últimos oito cálculos, salvo no `localStorage`.
- Alternância entre tema escuro e claro, com preferência salva no dispositivo.
- Interface adaptável, animações suaves e suporte a preferência por movimento reduzido.

## Tecnologias

- HTML5 semântico
- CSS3 (variáveis, Grid, efeitos glassmorphism e animações)
- JavaScript puro (Vanilla JS)
- Google Fonts: Space Grotesk e DM Sans

## Como executar

1. Baixe ou clone este repositório.
2. Abra `calculator-nexus/index.html` em um navegador moderno.

Não é necessária instalação de dependências nem etapa de build. A fonte pode usar uma família de fallback caso o Google Fonts não esteja acessível.

## Estrutura

```text
calculator-nexus/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Testes das operações

As operações matemáticas são implementadas por `calculateOperation`, uma função pura exportada também para execução de testes com Node.js. Na pasta `calculator-nexus`, valide a sintaxe e execute os casos abaixo:

```sh
node --check js/script.js
node -e "const { calculateOperation: c } = require('./js/script.js'); const assert = require('node:assert/strict'); assert.equal(c(12, 'add', 3), 15); assert.equal(c(12, 'subtract', 3), 9); assert.equal(c(12, 'multiply', 3), 36); assert.equal(c(12, 'divide', 3), 4); assert.equal(c(0.1, 'add', 0.2), 0.3); assert.throws(() => c(1, 'divide', 0), RangeError); console.log('Operações validadas.');"
```

## Privacidade

O histórico e a preferência de tema permanecem no armazenamento local do navegador e não são enviados a um servidor.
