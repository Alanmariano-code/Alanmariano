# Developer Registration System

Interface responsiva para cadastrar desenvolvedores, tecnologias e respectivos tempos de experiência. O projeto utiliza somente HTML5, CSS3 e JavaScript puro, sem frameworks.

## Como executar

Abra `index.html` diretamente no navegador ou inicie o Live Server na raiz do projeto.

## Funcionalidades

- Cadastro de nome completo e uma ou mais tecnologias.
- Adição e remoção independente de cada tecnologia.
- Seleção de experiência individual por tecnologia.
- Validação de campos com mensagens acessíveis e amigáveis.
- Exibição de sucesso e registro do objeto no console do navegador.
- Layout dark responsivo com suporte à preferência por movimento reduzido.

## Exemplo dos dados

```js
{
  nome: "Alan Mariano",
  tecnologias: [
    { nome: "JavaScript", experiencia: "3-4 anos" },
    { nome: "HTML", experiencia: "5+ anos" }
  ]
}
```
