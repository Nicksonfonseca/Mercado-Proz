const produtosLocalStorage = JSON.parse(localStorage.getItem("Produtos")) || []
const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
})

const listaProdutos = document.getElementById("lista-produtos")
function escreveNaTela(produtosLocalStorage) {
    listaProdutos.innerHTML = produtosLocalStorage.length
        ? produtosLocalStorage.map((produto) => `
        <div class="col">
            <div class="card h-100 shadow-sm produto-card">
                ${produto.img ? `<img src="${produto.img}" class="card-img-top" alt="${produto.nome}">` : ""}
                <div class="card-body">
                    <h3 class="card-title h5">${produto.nome}</h3>
                    <p id="preco" class="fw-bold text-success mb-0">${formatadorMoeda.format(Number(produto.preco))}</p>
                    <p id="categoria" class="card-text text-muted">${produto.categoria}</p>
                </div>
                <button class="btn btn-brand m-2" id="botaoCarrinho" onclick="adicionarAoCarrinho(${produto.id})">Adicionar ao Carrinho</button>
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
addEventListener("input", () => {
    const pesquisa = pesquisaInput.value.toLowerCase()
    const produtosFiltrados = produtosLocalStorage.filter((produto) => produto.nome.toLowerCase().includes(pesquisa))
    escreveNaTela(produtosFiltrados)
})

const carrinho = JSON.parse(localStorage.getItem("Carrinho")) || []

function adicionarAoCarrinho(id) {
    // 1 - Pegar o produto da lista principal
    const produto = produtosLocalStorage.find(produto => produto.id === id)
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
        </div>
        `
    }
    document.getElementById("itens-carrinho").innerHTML = linhas
}
desenhaCarrinho()