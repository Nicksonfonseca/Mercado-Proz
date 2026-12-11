const produtosLocalStorage = JSON.parse(localStorage.getItem("Produtos")) || []
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
})
const favoritos = JSON.parse(localStorage.getItem("Favoritos")) || []

const listaProdutos = document.getElementById("lista-produtos")
function escreveNaTela(produtosLocalStorage) {
    listaProdutos.innerHTML = produtosLocalStorage.length
        ? produtosLocalStorage.map((produto) => `
        <div class="col">
            <div class="card h-100 shadow-sm produto-card">
                <div class="card-body">
                    <h3 class="card-title h5">${produto.nome}</h3>
                    ${produto.promocao ? 
                        `
                        <del>${formatadorMoeda.format(Number(produto.preco))}</del>
                        <h4 class="fw-bold preco-promocional">${formatadorMoeda.format(Number(produto.promocao))}</h4>
                        <span class="badge" id="oferta">Oferta</span>
                        ` :
                        `<p class="fw-bold product-price mb-0" id="preco">${formatadorMoeda.format(Number(produto.preco))}</p>`
                    }
                    <p id="categoria" class="card-text text-muted">${produto.categoria}</p>
                    <button class="favorite-button${estaFavoritado(produto.id) ? " is-favorite" : ""}" type="button"
                        aria-label="${estaFavoritado(produto.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
                        aria-pressed="${estaFavoritado(produto.id)}" data-product-id="${produto.id}"
                        onclick="adicionarAoFavorito(${produto.id})">${estaFavoritado(produto.id) ? "★" : "☆"}</button>
                </div>
                <button class="btn btn-brand m-2" id="botaoCarrinho" onclick="adicionarAoCarrinho(${produto.id})">Adicionar ao Carrinho </button>
            </div>
        </div>
    `).join("")
        : `<div class="col-12"><div class="empty-state">Nenhum Produto Cadastrado</div></div>`
}
escreveNaTela(produtosLocalStorage)


// Passo 1 - Pegar o elemento select do html
const filtroCategoria = document.getElementById("filtroCategoria")
// Passo 2 - Pegar as categorias e transforma-las em unicas 
const categoria = produtosLocalStorage.map((produto) => produto.categoria)
const categoriasUnicas = [...new Set(categoria)]
// Passo 3 Escrever as categoria na tela 
filtroCategoria.innerHTML += categoriasUnicas.map((categoria) => `
    <option>${categoria}</option>
`).join("")

const ordenar = document.getElementById("Ordenar")

function atualizaListaProdutos() {
    let produtosExibidos = [...produtosLocalStorage]

    if (filtroCategoria.value !== "Todas") {
        produtosExibidos = produtosExibidos.filter((produto) =>
            produto.categoria === filtroCategoria.value)
    }

    if (ordenar.value === "precoMenor") {
        produtosExibidos.sort((a, b) => Number(a.preco) - Number(b.preco))
    } else if (ordenar.value === "precoMaior") {
        produtosExibidos.sort((a, b) => Number(b.preco) - Number(a.preco))
    }

    escreveNaTela(produtosExibidos)
}

filtroCategoria.addEventListener("change", atualizaListaProdutos)
ordenar.addEventListener("change", atualizaListaProdutos)

const pesquisaInput = document.getElementById("pesquisa")
pesquisaInput.addEventListener("input", () => {
    const pesquisa = pesquisaInput.value.toLowerCase()
    const produtosFiltrados = produtosLocalStorage.filter((produto) => produto.nome.toLowerCase().includes(pesquisa))
    escreveNaTela(produtosFiltrados)
})

const carrinho = JSON.parse(localStorage.getItem("Carrinho")) || []

function adicionarAoCarrinho(id) {
    // 1 - Pegar o produto da lista principal
    const produto = produtosLocalStorage.find(item => item.id === id)
    console.log(produto)

    // 2 - Verificar se ja tem no carrinho
    const item = carrinho.find(produto => produto.id == id)
    if (item) {
        // Se tiver aumenta a quantidade
        item.quantidade++
    } else {
        // Se não tiver adiciona com quantidade 1
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            categoria: produto.categoria,
            quantidade: 1
        })
    }
    // 3 - Salvar no LocalStorage
    localStorage.setItem("Carrinho", JSON.stringify(carrinho))
    console.table(carrinho)
    desenhaCarrinho()
}

function retirarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id === id)
    const item = carrinho[index]

    if (item.quantidade > 1) {
        item.quantidade--
    } else {
        carrinho.splice(index, 1)
    }

    localStorage.setItem("Carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function apagarDoCarrinho(id) {
    const index = carrinho.findIndex(produtosLocalStorage => produtosLocalStorage.id === id)
    carrinho.splice(index, 1)

    localStorage.setItem("Carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function desenhaCarrinho() {
    let linhas = ""
    let unidades = 0
    let totalCentavos = 0
    for (let index = 0; index < carrinho.length; index++) {
        const item = carrinho[index];
        unidades += item.quantidade
        const precoCentavos = Math.round(item.preco * 100)
        totalCentavos += precoCentavos * item.quantidade

        linhas += `
        <div>
            <strong>${item.nome}</strong>
            <div>${item.quantidade} x ${item.preco}</div>
            <button class="btn btn-sm btn-outline-success" onclick="adicionarAoCarrinho(${item.id})" id="adicionar">+</buttonf>
            <button class="btn btn-sm btn-outline-success" onclick="retirarDoCarrinho(${item.id})"id="diminiur">-</button>
            <button class="btn btn-sm btn-outline-danger" onclick="apagarDoCarrinho(${item.id})" id="remover">x</button>
        </div>
        `
    }
    document.getElementById("itens-carrinho").innerHTML = linhas
    document.getElementById("contador-carrinho").innerHTML = unidades
    document.getElementById("total-carrinho").innerHTML = formatadorMoeda.format(totalCentavos / 100)
}
desenhaCarrinho()

const btnCarrinho = document.getElementById("btn-carrinho")
const carrinhoLateral = document.getElementById("meu-carrinho")
const btnFavoritos = document.getElementById("btn-favoritos")
const listaFavoritosContainer = document.getElementById("lista-favoritos-container")

btnCarrinho.addEventListener("click", () => {
    carrinhoLateral.hidden = !carrinhoLateral.hidden
})

btnFavoritos.addEventListener("click", () => {
    listaFavoritosContainer.hidden = !listaFavoritosContainer.hidden
})

function limparCarrinho() {
    carrinho.length = 0
    localStorage.setItem("Carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function adicionarAoFavorito(id) {
    const produto = produtosLocalStorage.find(item => item.id === id)
    if (!produto) {
        return
    }
    if (estaFavoritado(id)) {
        favoritos.splice(favoritos.findIndex(item => item.id === id), 1)
        localStorage.setItem("Favoritos", JSON.stringify(favoritos))
        atualizaEstrelasFavoritos()
        desenhaFavoritos()
        return
    }
    favoritos.push({
        id: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        categoria: produto.categoria
    })
    localStorage.setItem("Favoritos", JSON.stringify(favoritos))
    console.table(favoritos)
    atualizaEstrelasFavoritos()
    desenhaFavoritos()
}

function estaFavoritado(id) {
    return favoritos.some(item => String(item.id) === String(id))
}

function atualizaEstrelasFavoritos() {
    document.querySelectorAll(".favorite-button").forEach((botao) => {
        const favoritado = estaFavoritado(botao.dataset.productId)
        botao.classList.toggle("is-favorite", favoritado)
        botao.textContent = favoritado ? "★" : "☆"
        botao.setAttribute("aria-label", favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos")
        botao.setAttribute("aria-pressed", String(favoritado))
    })
}

function desenhaFavoritos() {
    const listaFavoritos = document.getElementById("lista-favoritos")
    document.getElementById("contador-favorito").textContent = favoritos.length
    listaFavoritos.innerHTML = favoritos.length
        ? favoritos.map((item) => `
            <div class="col">
                <div class="card h-100 shadow-sm produto-card">
                    ${item.img ? `<img src="${item.img}" class="card-img-top" alt="${item.nome}">` : ""}
                    <div class="card-body">
                        <h3 class="card-title h5">${item.nome}</h3>
                        <p class="fw-bold text-success mb-0">${formatadorMoeda.format(Number(item.preco))}</p>
                        <p class="card-text text-muted">${item.categoria}</p>
                    </div>
                    <button class="btn btn-brand m-2" onclick="adicionarAoCarrinho(${item.id})" id="botaoAdicionar">Adicionar ao Carrinho</button>
                    <button class="btn btn-outline-danger m-2" onclick="removerDosFavoritos(${item.id})" id="botaoRemover">Remover dos Favoritos</button>
                </div>
            </div>
        `).join("")
        : `<div class="col-12"><div class="empty-state">Nenhum favorito adicionado</div></div>`
}

function removerDosFavoritos(id) {
    const index = favoritos.findIndex(item => item.id === id)
    if (index === -1) {
        return
    }

    favoritos.splice(index, 1)
    localStorage.setItem("Favoritos", JSON.stringify(favoritos))
    atualizaEstrelasFavoritos()
    desenhaFavoritos()
}

function limparFavorito() {
    favoritos.length = 0
    localStorage.setItem("Favoritos", JSON.stringify(favoritos))
    atualizaEstrelasFavoritos()
    desenhaFavoritos()
}

document.getElementById("contador-favorito").innerHTML = favoritos.length
desenhaFavoritos()
