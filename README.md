<h1 align="center">
  <img src="imagens/icone.png" alt="Ícone" width="48" valign="middle">
  Flappy Bird
</h1>

<p align="center">
  Recriação do clássico <strong>Flappy Bird</strong> feita com HTML, CSS e JavaScript puro, sem bibliotecas.
</p>

<p align="center">
  <a href="https://samuel-tb.github.io/Projeto-FlappyBird/"><strong>▶ Jogar agora</strong></a>
</p>

<p align="center">
  <img src="imagens/screenshot.png" alt="Captura de tela do jogo" width="720">
</p>

## Como jogar

| Ação | Controle |
| --- | --- |
| Voar / começar | `Espaço`, `↑`, `W`, `Enter`, clique ou toque na tela |
| Recomeçar | Qualquer um dos controles acima, depois do fim de jogo |

Passe entre os canos sem encostar neles nem no chão. Cada cano ultrapassado vale **1 ponto**, e a cada 5 pontos o jogo fica mais rápido.

## Funcionalidades

- Física com gravidade e impulso, como no jogo original
- Pássaro que inclina conforme sobe ou cai
- Tela de início e de fim de jogo, com reinício sem recarregar a página
- Recorde salvo no navegador (`localStorage`)
- Dificuldade progressiva
- Funciona com teclado, mouse e toque (celular)
- Tamanho se adapta a telas menores
- Animação com `requestAnimationFrame`, na mesma velocidade em qualquer taxa de atualização (60Hz, 144Hz…)

## Como rodar

### Online

Jogue direto no navegador pelo GitHub Pages:
**https://samuel-tb.github.io/Projeto-FlappyBird/**

### Localmente

Não precisa instalar nada.

```bash
git clone https://github.com/samuel-tb/Projeto-FlappyBird.git
cd Projeto-FlappyBird
```

Depois é só abrir o `index.html` no navegador.

## Ajustando o jogo

Todas as configurações ficam no objeto `CONFIG`, no topo de [`js/flappy.js`](js/flappy.js):

```js
const CONFIG = {
    abertura: 200,          // espaço entre o cano de cima e o de baixo
    espacoEntreCanos: 400,  // distância horizontal entre os pares de canos
    velocidadeInicial: 3,
    velocidadeMaxima: 7,
    aumentoACadaPontos: 5,
    gravidade: 0.45,
    forcaDoPulo: -8.5,
    ...
}
```

## Estrutura

```
Projeto-FlappyBird/
├── index.html
├── css/flappy.css       # estilos do jogo e das telas
├── js/flappy.js         # lógica do jogo
├── fonts/Pixel.ttf      # fonte do placar
└── imagens/             # sprite do pássaro, ícones e screenshot
```

## Tecnologias

- HTML5
- CSS3 (Flexbox, gradientes, animações)
- JavaScript (ES6+)
