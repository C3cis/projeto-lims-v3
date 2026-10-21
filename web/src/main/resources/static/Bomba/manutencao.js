// === MANUTENÇÕES ===
// Página para gerenciar manutenções de equipamentos

document.addEventListener('DOMContentLoaded', async () => {
    if (!sessionState.redirecionarSeNaoLogado()) return;

    const isAdmin = sessionState.eAdmin();
    const state = {
        manutencoes: [],
        equipamentos: [],
        selecionado: null
    };

    // === DOM ===
    const dom = {
        spanNome: document.querySelector('.nome-usuario'),
        pAcesso: document.querySelector('.informacoes-usuario p'),
        tbody: document.querySelector('tbody'),
        overlay: document.getElementById('overlay'),
        filtroStatus: document.getElementById('Pesquisa'),

        painelDetalhes: document.getElementById('painel-detalhes'),
        btnFecharPainel: document.getElementById('fechar-painel'),
        modalNovo: document.getElementById('modal-novo'),
        modalEditar: document.getElementById('modal-editar'),

        detalhes: {
            equipamento: document.getElementById('detalhe-id'),
            tipo: document.getElementById('detalhe-numero-serie'),
            dataInicio: document.getElementById('detalhe-nome-modelo'),
            status: document.getElementById('detalhe-fabricante'),
            prioridade: document.getElementById('detalhe-tipo'),
            notas: document.getElementById('detalhe-status')
        },

        formNovo: {
            equipamento: document.getElementById('novo-selecione-equipamento'),
            tipo: document.getElementById('novo-tipo-manutencao'),
            dataInicio: document.getElementById('novo-data-inicio'),
            status: document.getElementById('novo-status-manutencao'),
            prioridade: document.getElementById('novo-prioridade-manutencao'),
            notas: document.getElementById('novo-notas-tecnicas')
        },

        formEdit: {
            id: document.getElementById('edit-id'),
            equipamento: document.getElementById('edit-equipamento'),
            modelo: document.getElementById('edit-modelo'),
            serie: document.getElementById('edit-serie'),
            tecnico: document.getElementById('edit-tecnico'),
            data: document.getElementById('edit-data'),
            status: document.getElementById('edit-manutencao-status'),
            contexto: document.getElementById('edit-contexto')
        },

        btnAbrirNovo: document.getElementById('btn-novo'),
        btnCadastrar: document.getElementById('btn-cadastrar'),
        btnSalvarEdicao: document.getElementById('btn-salvar')
    };

    // Manutenções: técnico também pode cadastrar e editar (acesso liberado)

    // === MAPA DE STATUS (classes do tags.css) ===
    const classeStatusManut = s => ({
        'PENDENTE': 'status-pendente', 'EM_ANALISE': 'status-em-analise',
        'CONCLUIDA': 'status-concluido', 'CANCELADA': 'status-cancelado'
    }[s] || 'status-pendente');

    const rotuloStatus = s => ({
        'PENDENTE': 'Pendente', 'EM_ANALISE': 'Em Análise',
        'CONCLUIDA': 'Concluída', 'CANCELADA': 'Cancelada'
    }[s] || s || '—');

    // === RENDERIZAÇÃO ===
    function renderizarTabela(lista) {
        if (!dom.tbody) return;
        dom.tbody.innerHTML = '';

        lista.forEach(m => {
            const tr = document.createElement('tr');
            tr.className = 'linha-clicavel';
            let html = `
                <td>
                    <div class="manut-celula-main">
                        <strong>${m.nomeEquipamento || '—'}</strong>
                        <small>${m.numeroSerieEquipamento || ''}</small>
                    </div>
                </td>
                <td><div class="manut-txt-truncate">${m.notasTecnicas || '—'}</div></td>
                <td>${m.idUsuario || 'Não atribuído'}</td>
                <td>${m.dataInicio || '—'}</td>
                <td><span class="tag ${classeStatusManut(m.status)}">${rotuloStatus(m.status)}</span></td>
            `;

            html += `
                <td class="acoes">
                    <button class="manut-btn-editar-cor"><img src="/static/imagens/Pincel.png" alt="Editar"></button>
                </td>
            `;

            tr.innerHTML = html;

            tr.addEventListener('click', (e) => {
                if (!e.target.closest('.acoes')) {
                    state.selecionado = m;
                    renderizarDetalhes(m);
                    dom.painelDetalhes?.classList.add('aberto');
                    dom.overlay?.classList.add('visivel');
                }
            });

            const btnEd = tr.querySelector('.manut-btn-editar-cor');
            if (btnEd) {
                btnEd.addEventListener('click', (e) => {
                    e.stopPropagation();
                    abrirModalEdicao(m);
                });
            }

            dom.tbody.appendChild(tr);
        });
    }

    function renderizarDetalhes(m) {
        dom.detalhes.equipamento.textContent = m.nomeEquipamento || '—';
        dom.detalhes.tipo.textContent = m.tipo || 'Não especificado';
        dom.detalhes.dataInicio.textContent = m.dataInicio || '—';
        dom.detalhes.status.textContent = m.status || '—';
        dom.detalhes.prioridade.textContent = m.priorityLabel || 'Média';
        dom.detalhes.notas.textContent = m.notasTecnicas || 'Sem observações adicionais.';
    }

    // === MODAL EDIÇÃO ===
    function abrirModalEdicao(m) {
        dom.formEdit.id.value = m.idManutencao || '';
        dom.formEdit.equipamento.value = m.nomeEquipamento || '';
        dom.formEdit.modelo.value = m.nomeEquipamento || '';
        dom.formEdit.serie.value = m.numeroSerieEquipamento || '';
        dom.formEdit.tecnico.value = m.idUsuario || '';
        dom.formEdit.data.value = m.dataInicio || '';
        dom.formEdit.status.value = m.status || '';
        dom.formEdit.contexto.value = m.notasTecnicas || '';

        if (dom.modalEditar) dom.modalEditar.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    }

    // === FECHAR MODAIS ===
    function fecharModais() {
        if (dom.modalNovo) dom.modalNovo.style.display = 'none';
        if (dom.modalEditar) dom.modalEditar.style.display = 'none';
        dom.painelDetalhes?.classList.remove('aberto');
        dom.overlay?.classList.remove('visivel');
        document.body.style.overflow = 'auto';
    }

    // === CARREGAR DADOS ===
    async function carregarDados() {
        try {
            const res = await fetch('/api/manutencoes/lista/todos', {
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });

            if (!res.ok) throw new Error('Erro ao carregar manutenções');

            state.manutencoes = await res.json();
            renderizarTabela(state.manutencoes);
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    async function carregarEquipamentos() {
        try {
            const res = await fetch('/api/equipamentos/unidades/select', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });

            if (!res.ok) throw new Error('Erro ao carregar equipamentos');

            state.equipamentos = await res.json();
            preencherSelectEquipamentos();
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    function preencherSelectEquipamentos() {
        if (!dom.formNovo.equipamento) return;
        dom.formNovo.equipamento.innerHTML = '<option value="">-- Selecione um Equipamento --</option>';
        // /select retorna [{ id, nome }] de unidades (nome = modelo + nº série)
        state.equipamentos.forEach(eq => {
            const option = document.createElement('option');
            option.value = eq.id;
            option.textContent = eq.nome;
            dom.formNovo.equipamento.appendChild(option);
        });
    }

    // === EVENT LISTENERS ===

    dom.btnAbrirNovo?.addEventListener('click', async () => {
        // Rebusca os equipamentos para refletir cadastros recentes
        await carregarEquipamentos();
        if (dom.modalNovo) dom.modalNovo.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    });

    dom.btnCadastrar?.addEventListener('click', async () => {
        const idEquipamento = dom.formNovo.equipamento.value;
        const tipo = dom.formNovo.tipo.value;
        const dataInicio = dom.formNovo.dataInicio.value;
        const status = dom.formNovo.status?.value || 'PENDENTE';
        const prioridade = dom.formNovo.prioridade?.value || 'MEDIA';
        const notas = dom.formNovo.notas?.value || '';

        if (!idEquipamento || !tipo || !dataInicio) {
            mostrarToast('Preencha todos os campos obrigatórios', 'ERROR');
            return;
        }

        try {
            const res = await fetch('/api/manutencoes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    idEquipamentoUnidade: parseInt(idEquipamento),
                    tipo,
                    prioridade: parseInt(prioridade) || 3,
                    notasTecnicas: notas
                })
            });

            if (!res.ok) throw new Error('Erro ao cadastrar manutenção');

            await carregarDados();
            fecharModais();
            mostrarToast('Manutenção cadastrada com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnSalvarEdicao?.addEventListener('click', async () => {
        const id = dom.formEdit.id.value;
        const status = dom.formEdit.status.value;

        if (!id || !status) {
            mostrarToast('Preencha os campos obrigatórios', 'ERROR');
            return;
        }

        try {
            const res = await fetch(`/api/manutencoes/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    status,
                    notasTecnicas: dom.formEdit.contexto.value
                })
            });

            if (!res.ok) throw new Error('Erro ao atualizar manutenção');

            await carregarDados();
            fecharModais();
            mostrarToast('Manutenção atualizada com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.filtroStatus?.addEventListener('change', () => {
        const filtro = dom.filtroStatus.value;
        if (!filtro || filtro === 'TODOS') {
            renderizarTabela(state.manutencoes);
        } else {
            renderizarTabela(state.manutencoes.filter(m => m.status === filtro));
        }
    });

    document.querySelectorAll('.fechar-modal, #fechar-painel, #overlay').forEach(el => {
        el?.addEventListener('click', fecharModais);
    });

    if (dom.overlay) {
        dom.overlay.addEventListener('click', fecharModais);
    }

    // === INICIALIZAÇÃO ===
    dom.spanNome.textContent = sessionState.user?.nome || 'Usuário';
    dom.pAcesso.textContent = sessionState.user?.perfis?.join(', ') || 'Usuário';

    await Promise.all([carregarDados(), carregarEquipamentos()]);
});