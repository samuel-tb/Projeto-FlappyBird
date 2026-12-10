// ===== Configurações do jogo (tudo num lugar só, fácil de ajustar) =====
const CONFIG = {
    abertura: 200,          // espaço entre o cano de cima e o de baixo
    espacoEntreCanos: 400,  // distância horizontal entre os pares de canos
    velocidadeInicial: 3,   // px por quadro (a 60 fps)
    velocidadeMaxima: 7,
    aumentoACadaPontos: 5,  // a cada X pontos o jogo acelera
    gravidade: 0.45,
    forcaDoPulo: -8.5,
    velocidadeMaximaQueda: 12,
    margemColisao: 6        // "encolhe" a caixa de colisão do pássaro (a imagem tem sobras)
}

// função responsável por criar os elementos na tela
function novoElemento(tagName, className) {
    const elem = document.createElement(tagName)
    elem.className = className
    return elem
}

// cria uma barreira (cano). reversa = cano de cima
function Barreira(reversa = false) {
    this.elemento = novoElemento('div', 'barreira')

    const borda = novoElemento('div', 'borda')
    const corpo = novoElemento('div', 'corpo')

    this.elemento.appendChild(reversa ? corpo : borda)
    this.elemento.appendChild(reversa ? borda : corpo)

    this.setAltura = altura => corpo.style.height = `${altura}px`
}

function ParDeBarreiras(altura, abertura, x) {
    this.elemento = novoElemento('div', 'par-de-barreiras')

    this.superior = new Barreira(true)
    this.inferior = new Barreira(false)

    this.elemento.appendChild(this.superior.elemento)
    this.elemento.appendChild(this.inferior.elemento)

    // a posição fica guardada numa variável, em vez de ser lida do CSS a cada quadro
    let posX = x

    this.sortearAbertura = () => {
        const margem = 40 // evita aberturas coladas no teto ou no chão
        const alturaSuperior = margem + Math.random() * (altura - abertura - margem * 2)
        const alturaInferior = altura - abertura - alturaSuperior

        this.superior.setAltura(alturaSuperior)
        this.inferior.setAltura(alturaInferior)
    }

    this.getX = () => posX
    this.setX = novoX => {
        posX = novoX
        this.elemento.style.transform = `translateX(${novoX}px)` // transform é mais leve que left
    }

    this.sortearAbertura()
    this.setX(x)
}

function Barreiras(altura, largura, abertura, espaco, notificarPonto) {
    this.pares = [0, 1, 2, 3].map(i =>
        new ParDeBarreiras(altura, abertura, largura + espaco * i))

    const larguraDoCano = 130 // largura da borda (.barreira .borda no CSS)
    // o ponto conta quando o cano passa inteiro pelo pássaro (60px de largura, no centro)
    const meio = largura / 2 - 30 - larguraDoCano

    this.animar = deslocamento => {
        this.pares.forEach(par => {
            const xAntes = par.getX()
            par.setX(xAntes - deslocamento)

            // quando o cano sai da tela, volta pro fim da fila com nova abertura
            if (par.getX() < -larguraDoCano) {
                par.setX(par.getX() + espaco * this.pares.length)
                par.sortearAbertura()
            }

            const cruzouOMeio = xAntes >= meio && par.getX() < meio
            if (cruzouOMeio) notificarPonto()
        })
    }
}

function Passaro(alturaJogo) {
    // a div é a "caixa de colisão" e a imagem dentro dela é que gira;
    // assim a rotação não aumenta a área de colisão
    this.elemento = novoElemento('div', 'passaro')
    const imagem = novoElemento('img', '')
    imagem.src = 'imagens/passaro.png'
    imagem.draggable = false
    this.elemento.appendChild(imagem)

    let y = alturaJogo / 2
    let velocidade = 0

    this.getY = () => y
    this.setY = novoY => {
        y = novoY
        this.elemento.style.bottom = `${y}px`
    }

    // pulo de verdade: dá um impulso pra cima, e a gravidade puxa de volta
    this.pular = () => velocidade = CONFIG.forcaDoPulo

    // retorna true se bateu no chão ou no teto
    this.animar = dt => {
        velocidade = Math.min(velocidade + CONFIG.gravidade * dt, CONFIG.velocidadeMaximaQueda)
        this.setY(y - velocidade * dt)

        // inclina o pássaro conforme sobe ou cai
        const angulo = Math.max(-25, Math.min(velocidade * 6, 80))
        imagem.style.transform = `rotate(${angulo}deg)`

        const alturaMaxima = alturaJogo - this.elemento.clientHeight
        if (y <= 0) { this.setY(0); return true }
        if (y >= alturaMaxima) { this.setY(alturaMaxima); velocidade = 0 }
        return false
    }

    this.setY(y)
}

function Progresso() {
    this.elemento = novoElemento('span', 'progresso')
    this.atualizarPontos = pontos => this.elemento.textContent = pontos
    this.atualizarPontos(0)
}

// tela de início / fim de jogo
function Mensagem() {
    this.elemento = novoElemento('div', 'mensagem')
    this.mostrar = html => {
        this.elemento.innerHTML = html
        this.elemento.classList.add('visivel')
    }
    this.esconder = () => this.elemento.classList.remove('visivel')
}

// recorde salvo no navegador
const Recorde = {
    chave: 'flappy-recorde',
    ler() {
        try { return Number(localStorage.getItem(this.chave)) || 0 } catch { return 0 }
    },
    salvar(pontos) {
        try { localStorage.setItem(this.chave, pontos) } catch { /* navegador sem storage */ }
    }
}

function estaoSobrepostos(elementoA, elementoB, margem = 0) {
    const a = elementoA.getBoundingClientRect()
    const b = elementoB.getBoundingClientRect()

    const horizontal = a.left + margem < b.right && b.left < a.right - margem
    const vertical = a.top + margem < b.bottom && b.top < a.bottom - margem

    return horizontal && vertical
}

function colidiu(passaro, barreiras) {
    return barreiras.pares.some(par =>
        estaoSobrepostos(passaro.elemento, par.superior.elemento, CONFIG.margemColisao)
        || estaoSobrepostos(passaro.elemento, par.inferior.elemento, CONFIG.margemColisao))
}

function FlappyBird() {
    const areaDoJogo = document.querySelector('[tp-flappy]')
    const mensagem = new Mensagem()

    let estado = 'inicio' // 'inicio' | 'jogando' | 'fim'
    let pontos, velocidade, progresso, barreiras, passaro
    let ultimoTempo = null
    let fimEm = 0

    const montar = () => {
        areaDoJogo.innerHTML = ''
        const altura = areaDoJogo.clientHeight
        const largura = areaDoJogo.clientWidth

        pontos = 0
        velocidade = CONFIG.velocidadeInicial
        progresso = new Progresso()
        passaro = new Passaro(altura)
        barreiras = new Barreiras(altura, largura, CONFIG.abertura, CONFIG.espacoEntreCanos, () => {
            progresso.atualizarPontos(++pontos)
            if (pontos % CONFIG.aumentoACadaPontos === 0) {
                velocidade = Math.min(velocidade + 0.5, CONFIG.velocidadeMaxima)
            }
        })

        barreiras.pares.forEach(par => areaDoJogo.appendChild(par.elemento))
        areaDoJogo.appendChild(passaro.elemento)
        areaDoJogo.appendChild(progresso.elemento)
        areaDoJogo.appendChild(mensagem.elemento)

        mensagem.mostrar(`
            <p class="titulo">Pronto?</p>
            <p>Espaço, clique ou toque para voar</p>
            <p class="pequeno">Recorde: ${Recorde.ler()}</p>`)
        estado = 'inicio'
    }

    const fimDeJogo = () => {
        estado = 'fim'
        fimEm = performance.now()
        const recordeAnterior = Recorde.ler()
        const novoRecorde = pontos > recordeAnterior
        if (novoRecorde) Recorde.salvar(pontos)

        areaDoJogo.classList.add('tremendo')
        setTimeout(() => areaDoJogo.classList.remove('tremendo'), 300)

        mensagem.mostrar(`
            <p class="titulo">Fim de jogo</p>
            <p>Pontos: ${pontos}</p>
            <p class="pequeno">${novoRecorde ? 'Novo recorde!' : `Recorde: ${recordeAnterior}`}</p>
            <p class="pequeno">Pressione para jogar de novo</p>`)
    }

    // um único ponto de entrada pra todos os controles
    const acao = () => {
        if (estado === 'inicio') {
            estado = 'jogando'
            mensagem.esconder()
            passaro.pular()
        } else if (estado === 'jogando') {
            passaro.pular()
        } else if (performance.now() - fimEm > 500) { // evita reiniciar sem querer
            montar()
        }
    }

    window.addEventListener('keydown', e => {
        if (e.repeat) return // segurar a tecla não conta como vários pulos
        if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(e.code)) {
            e.preventDefault() // impede o espaço de rolar a página
            acao()
        }
    })
    areaDoJogo.addEventListener('pointerdown', e => {
        e.preventDefault()
        acao()
    })

    // requestAnimationFrame sincroniza com a tela; dt mantém a velocidade igual
    // em monitores de 60Hz, 144Hz etc.
    const loop = tempo => {
        const dt = ultimoTempo === null ? 1 : Math.min((tempo - ultimoTempo) / (1000 / 60), 3)
        ultimoTempo = tempo

        if (estado === 'jogando') {
            barreiras.animar(velocidade * dt)
            const bateuNoChao = passaro.animar(dt)
            if (bateuNoChao || colidiu(passaro, barreiras)) fimDeJogo()
        }

        requestAnimationFrame(loop)
    }

    this.start = () => {
        montar()
        requestAnimationFrame(loop)
    }
}

new FlappyBird().start()
