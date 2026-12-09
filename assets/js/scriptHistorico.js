const formatadorMoedaHistorico = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
})

const listaHistorico = document.getElementById("itensHistorico")
const chaveHistorico = "HistoricoCompras"

function carregarHistorico() {
    if (!listaHistorico) {
        return
    }

    const historico = JSON.parse(localStorage.getItem(chaveHistorico)) || []
    listaHistorico.innerHTML = historico.flatMap((compra, index) =>
        compra.produtos.map(produto => `
            <tr>
                <td>${index + 1}</td>
                <td>${produto.nome} (${produto.quantidade}x)</td>
                <td>${formatadorMoedaHistorico.format(Number(produto.preco) * produto.quantidade)}</td>
                <td>${compra.data}</td>
            </tr>
        `)
    ).join("")
}

function finalizarCompra() {
    if (carrinho.length === 0) {
        window.alert("O carrinho está vazio. Adicione produtos antes de finalizar a compra.")
        return
    }

    const historico = JSON.parse(localStorage.getItem(chaveHistorico)) || []
    const produtos = carrinho.map(produto => ({ ...produto }))
    const totalCentavos = produtos.reduce((total, produto) =>
        total + Math.round(Number(produto.preco) * 100) * produto.quantidade, 0
    )

    historico.unshift({
        data: new Date().toLocaleString(),
        produtos,
        total: totalCentavos / 100
    })

    localStorage.setItem(chaveHistorico, JSON.stringify(historico))
    limparCarrinho()
}

carregarHistorico()
