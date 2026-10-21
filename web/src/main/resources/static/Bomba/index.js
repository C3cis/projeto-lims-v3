// === DASHBOARD (Meu Painel) ===
// Carrega resumo nos cards e a tabela de pedidos PENDENTES (somente visualização),
// atualizando periodicamente.

document.addEventListener('DOMContentLoaded', () => {
    if (!sessionState.redirecionarSeNaoLogado()) return;

    // Preenche identificação do usuário no cabeçalho
    const spanNome = document.querySelector('.nome-usuario');
    const pAcesso = document.querySelector('.informacoes-usuario p');
    if (spanNome) spanNome.textContent = sessionState.user?.nome || 'Usuário';
    if (pAcesso) pAcesso.textContent = sessionState.user?.perfis?.join(', ') || 'Usuário';

    const tbody = document.getElementById('tbody-pedidos-recentes');

    // === MAPAS DE EXIBIÇÃO (classes do tags.css) ===
    const labelTipo = t => ({ 'EQUIPAMENTO': 'Equipamento', 'MANUTENCAO': 'Manutenção' }[t] || t || '—');

    const labelStatus = s => ({
        'PENDENTE': 'Pendente', 'EM_ANALISE': 'Em Análise',
        'CONCLUIDO': 'Concluído', 'CANCELADO': 'Cancelado'
    }[s] || s || '—');

    const classeStatus = s => ({
        'PENDENTE': 'status-pendente', 'EM_ANALISE': 'status-em-analise',
        'CONCLUIDO': 'status-concluido', 'CANCELADO': 'status-cancelado'
    }[s] || 'status-pendente');

    const classePrioridade = p => ({
        'ALTA': 'prioridade-alta', 'MEDIA': 'prioridade-media', 'BAIXA': 'prioridade-baixa'
    }[p] || 'prioridade-baixa');

    const formatarData = d => {
        if (!d) return '—';
        const dt = new Date(d);
        return isNaN(dt) ? d : dt.toLocaleDateString('pt-BR');
    };

    // === CARDS DE RESUMO ===
    async function carregarResumo() {
        try {
            const res = await fetch('/api/dashboard/resumo', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao buscar dados do dashboard');
            const dados = await res.json();
            document.getElementById('card-equipamentos').textContent = dados.totalEquipamentos || 0;
            document.getElementById('card-pedidos-recentes').textContent = dados.totalPedidos || 0;
            document.getElementById('card-manutencoes-pendentes').textContent = dados.manutencoesPendentes || 0;
            document.getElementById('card-manutencoes-concluidas').textContent = dados.manutencoesConcluidas || 0;
        } catch (err) {
            // silencioso no auto-refresh para não floodar de toasts
        }
    }

    // === TABELA DE PEDIDOS PENDENTES (somente leitura) ===
    function renderizarPendentes(lista) {
        if (!tbody) return;
        tbody.innerHTML = '';

        if (!lista.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-gray);padding:32px">Nenhum pedido pendente</td></tr>';
            return;
        }

        lista.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${p.idPedido || '—'}</td>
                <td class="manut-txt-truncate">${p.descricao || '—'}</td>
                <td>${labelTipo(p.tipoPedido)}</td>
                <td><span class="tag ${classePrioridade(p.prioridade)}">${p.prioridade || '—'}</span></td>
                <td><span class="tag ${classeStatus(p.status)}">${labelStatus(p.status)}</span></td>
                <td>${formatarData(p.dataPedido)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    async function carregarPendentes() {
        try {
            const res = await fetch('/api/pedidos/status/pendentes?size=50', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao carregar pedidos pendentes');
            const dados = await res.json();
            const lista = Array.isArray(dados) ? dados : (dados.content || []);
            renderizarPendentes(lista);
        } catch (err) {
            // silencioso no auto-refresh
        }
    }

    async function atualizarTudo() {
        await Promise.all([carregarResumo(), carregarPendentes()]);
    }

    // Carga inicial + atualização automática a cada 10s
    atualizarTudo();
    setInterval(atualizarTudo, 10000);
});
