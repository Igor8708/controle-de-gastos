// Estado da aplicação
let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];
let filtroAtual = 'todos';

// Elementos do DOM
const form = document.getElementById('form-transacao');
const listaTransacoes = document.getElementById('transacoes-lista');
const listaVazia = document.getElementById('lista-vazia');
const totalReceitasEl = document.getElementById('total-receitas');
const totalDespesasEl = document.getElementById('total-despesas');
const saldoTotalEl = document.getElementById('saldo-total');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    // Define a data atual no input
    document.getElementById('data').valueAsDate = new Date();
    atualizarInterface();
});

// Adicionar nova transação
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const transacao = {
        id: Date.now(),
        descricao: document.getElementById('descricao').value,
        valor: parseFloat(document.getElementById('valor').value),
        tipo: document.getElementById('tipo').value,
        categoria: document.getElementById('categoria').value,
        data: document.getElementById('data').value
    };
    
    transacoes.push(transacao);
    salvarDados();
    atualizarInterface();
    form.reset();
    document.getElementById('data').valueAsDate = new Date();
    
    // Feedback visual
    mostrarNotificacao('Transação adicionada com sucesso! ✅');
});

// Salvar no localStorage
function salvarDados() {
    localStorage.setItem('transacoes', JSON.stringify(transacoes));
}

// Atualizar toda a interface
function atualizarInterface() {
    renderizarTransacoes();
    atualizarResumo();
}

// Renderizar lista de transações
function renderizarTransacoes() {
    const transacoesFiltradas = filtroAtual === 'todos' 
        ? transacoes 
        : transacoes.filter(t => t.tipo === filtroAtual);
    
    // Ordenar por data (mais recente primeiro)
    transacoesFiltradas.sort((a, b) => new Date(b.data) - new Date(a.data));
    
    if (transacoesFiltradas.length === 0) {
        listaVazia.style.display = 'block';
        listaTransacoes.innerHTML = '';
        return;
    }
    
    listaVazia.style.display = 'none';
    listaTransacoes.innerHTML = transacoesFiltradas.map(t => `
        <li class="transacao-item ${t.tipo}">
            <div class="transacao-info">
                <h4>${t.descricao}</h4>
                <small>📅 ${formatarData(t.data)} | 🏷️ ${formatarCategoria(t.categoria)}</small>
            </div>
            <div class="transacao-valor">
                <span class="valor">${t.tipo === 'receita' ? '+' : '-'} ${formatarMoeda(t.valor)}</span>
                <button onclick="excluirTransacao(${t.id})" class="btn-excluir" title="Excluir">🗑️</button>
            </div>
        </li>
    `).join('');
}

// Atualizar resumo financeiro
function atualizarResumo() {
    const receitas = transacoes
        .filter(t => t.tipo === 'receita')
        .reduce((acc, t) => acc + t.valor, 0);
    
    const despesas = transacoes
        .filter(t => t.tipo === 'despesa')
        .reduce((acc, t) => acc + t.valor, 0);
    
    const saldo = receitas - despesas;
    
    totalReceitasEl.textContent = formatarMoeda(receitas);
    totalDespesasEl.textContent = formatarMoeda(despesas);
    saldoTotalEl.textContent = formatarMoeda(saldo);
    
    // Mudar cor do saldo se negativo
    saldoTotalEl.style.color = saldo < 0 ? '#e74c3c' : '#3498db';
}

// Excluir transação
function excluirTransacao(id) {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
        transacoes = transacoes.filter(t => t.id !== id);
        salvarDados();
        atualizarInterface();
        mostrarNotificacao('Transação excluída! 🗑️');
    }
}

// Filtrar transações
function filtrarTransacoes(tipo) {
    filtroAtual = tipo;
    
    // Atualizar botões ativos
    document.querySelectorAll('.filtro').forEach(btn => {
        btn.classList.remove('ativo');
        if (btn.textContent.toLowerCase().includes(tipo === 'todos' ? 'todos' : tipo === 'receita' ? 'receitas' : 'despesas')) {
            btn.classList.add('ativo');
        }
    });
    
    renderizarTransacoes();
}

// Limpar todas as transações
function limparTudo() {
    if (transacoes.length === 0) {
        mostrarNotificacao('Não há transações para limpar!');
        return;
    }
    
    if (confirm('⚠️ ATENÇÃO: Isso apagará TODAS as transações permanentemente!\n\nDeseja continuar?')) {
        transacoes = [];
        salvarDados();
        atualizarInterface();
        mostrarNotificacao('Todas as transações foram removidas! 🧹');
    }
}

// Funções utilitárias
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

function formatarData(dataString) {
    const data = new Date(dataString + 'T00:00:00');
    return data.toLocaleDateString('pt-BR');
}

function formatarCategoria(categoria) {
    const categorias = {
        'alimentacao': 'Alimentação',
        'transporte': 'Transporte',
        'moradia': 'Moradia',
        'lazer': 'Lazer',
        'saude': 'Saúde',
        'salario': 'Salário',
        'freelance': 'Freelance',
        'outros': 'Outros'
    };
    return categorias[categoria] || categoria;
}

function mostrarNotificacao(mensagem) {
    // Criar elemento de notificação
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 1000;
        font-weight: bold;
        animation: slideIn 0.3s ease;
    `;
    notif.textContent = mensagem;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.remove();
    }, 3000);
}

// Adicionar animação CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);