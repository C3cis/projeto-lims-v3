// === RELATÓRIOS ===

document.addEventListener('DOMContentLoaded', async () => {
    if (!sessionState.redirecionarSeNaoLogado()) return;

    if (!sessionState.eAdmin()) {
        window.location.href = '/principal';
        return;
    }

    const dom = {
        spanNome:  document.querySelector('.nome-usuario'),
        pAcesso:   document.querySelector('.informacoes-usuario p'),
        selectEq:  document.getElementById('select-equipamento'),
        resultado: document.getElementById('relatorio-resultado')
    };

    if (dom.spanNome) dom.spanNome.textContent = sessionState.user?.nome || 'Usuário';
    if (dom.pAcesso) dom.pAcesso.textContent = sessionState.user?.perfis?.join(', ') || 'Usuário';

    // === CARREGAR LISTA DE EQUIPAMENTOS ===
    async function carregarEquipamentos() {
        try {
            const res = await fetch('/api/equipamentos/unidades/select', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao carregar equipamentos');
            const lista = await res.json();

            if (!dom.selectEq) return;
            // Preserva a seleção atual e recria as opções (reflete cadastros recentes)
            const atual = dom.selectEq.value;
            dom.selectEq.innerHTML = '<option value="">— Selecione um equipamento —</option>';
            // /select retorna [{ id, nome }] de unidades (nome = modelo + nº série)
            lista.forEach(eq => {
                const opt = document.createElement('option');
                opt.value = eq.id;
                opt.textContent = eq.nome;
                dom.selectEq.appendChild(opt);
            });
            dom.selectEq.value = atual;
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    // === CARREGAR FICHA DO EQUIPAMENTO ===
    async function carregarFicha(idUnidade) {
        if (!dom.resultado) return;
        dom.resultado.innerHTML = '<p style="color:#a3aed0;padding:16px">Carregando...</p>';

        try {
            const res = await fetch(`/api/relatorios/ficha/unidade/${idUnidade}`, {
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao carregar ficha do equipamento');
            const dados = await res.json();
            renderizarFicha(dados);
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
            dom.resultado.innerHTML = `<p class="relatorio-vazio">Erro: ${err.message}</p>`;
        }
    }

    // === RENDERIZAR FICHA ===
    function renderizarFicha(dados) {
        const { equipamento, manutencoes, pedidos } = dados;

        const manutencoesHtml = (manutencoes || []).length
            ? (manutencoes || []).map(m => `
                <div class="relatorio-item-entry">
                    <div><span>Tipo</span>${m.tipo || '—'}</div>
                    <div><span>Status</span>${m.status || '—'}</div>
                    <div><span>Prioridade</span>${m.priorityLabel || '—'}</div>
                    <div><span>Início</span>${m.dataInicio || '—'}</div>
                    <div><span>Fim</span>${m.dataFim || 'Em aberto'}</div>
                    ${m.notasTecnicas ? `<div style="grid-column:1/-1"><span>Notas</span>${m.notasTecnicas}</div>` : ''}
                </div>`).join('')
            : '<p class="relatorio-vazio">Nenhuma manutenção registrada</p>';

        const pedidosHtml = (pedidos || []).length
            ? (pedidos || []).map(p => `
                <div class="relatorio-item-entry">
                    <div><span>Pedido</span>#${p.idPedido || '—'}</div>
                    <div><span>Status</span>${p.statusPedido || '—'}</div>
                    <div><span>Quantidade</span>${p.quantidade ?? '—'}</div>
                    ${p.observacao ? `<div style="grid-column:1/-1"><span>Observação</span>${p.observacao}</div>` : ''}
                </div>`).join('')
            : '<p class="relatorio-vazio">Nenhum pedido vinculado</p>';

        dom.resultado.innerHTML = `
            <div class="relatorio-cards">

                <div class="relatorio-card">
                    <h3>Dados do Equipamento</h3>
                    <div class="relatorio-ficha">
                        <div class="relatorio-ficha-item">
                            <label>Modelo</label>
                            <p>${equipamento?.nomeEquipamento || '—'}</p>
                        </div>
                        <div class="relatorio-ficha-item">
                            <label>Número de Série</label>
                            <p>${equipamento?.numeroSerie || '—'}</p>
                        </div>
                        <div class="relatorio-ficha-item">
                            <label>Tipo</label>
                            <p>${equipamento?.tipoEquipamento || '—'}</p>
                        </div>
                        <div class="relatorio-ficha-item">
                            <label>Status</label>
                            <p>${equipamento?.status || '—'}</p>
                        </div>
                        <div class="relatorio-ficha-item">
                            <label>Localização</label>
                            <p>${equipamento?.nomeLocalizacao || '—'}</p>
                        </div>
                        <div class="relatorio-ficha-item">
                            <label>Data de Aquisição</label>
                            <p>${equipamento?.dataAquisicao || '—'}</p>
                        </div>
                    </div>
                </div>

                <div class="relatorio-card">
                    <h3>Manutenções Relacionadas
                        <span style="font-size:13px;font-weight:400;color:var(--text-gray);margin-left:8px">
                            (${(manutencoes || []).length} registro(s))
                        </span>
                    </h3>
                    <div class="relatorio-item-lista">${manutencoesHtml}</div>
                </div>

                <div class="relatorio-card">
                    <h3>Pedidos Vinculados
                        <span style="font-size:13px;font-weight:400;color:var(--text-gray);margin-left:8px">
                            (${(pedidos || []).length} registro(s))
                        </span>
                    </h3>
                    <div class="relatorio-item-lista">${pedidosHtml}</div>
                </div>

            </div>
        `;
    }

    // === EVENTO SELECT ===
    // Ao abrir o select, rebusca a lista para refletir equipamentos recém-cadastrados
    dom.selectEq?.addEventListener('mousedown', () => { carregarEquipamentos(); });

    dom.selectEq?.addEventListener('change', () => {
        const id = dom.selectEq.value;
        if (id) carregarFicha(id);
    });

    await carregarEquipamentos();
});
