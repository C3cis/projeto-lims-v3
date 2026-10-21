// === PEDIDOS ===

document.addEventListener('DOMContentLoaded', async () => {
    if (!sessionState.redirecionarSeNaoLogado()) return;

    const isAdmin = sessionState.eAdmin();
    const state = { lista: [], projetos: [], equipamentos: [], selecionado: null };

    // === DOM ===
    const dom = {
        spanNome:  document.querySelector('.nome-usuario'),
        pAcesso:   document.querySelector('.informacoes-usuario p'),
        tbody:     document.getElementById('tbody-pedidos'),
        overlay:   document.getElementById('overlay'),
        filtro:    document.getElementById('Pesquisa'),

        painelDetalhes: document.getElementById('painel-detalhes'),
        conteudoPainel: document.getElementById('conteudo-dinamico'),
        modalEscolha:   document.getElementById('modal-escolha-pedido'),
        modalNovo:      document.getElementById('modal-novo-pedido'),

        btnNovo:          document.getElementById('btn-novo'),
        btnEscolhaEquip:  document.getElementById('btn-escolha-equipamento'),
        btnEscolhaManut:  document.getElementById('btn-escolha-manutencao'),
        btnCadastrar:     document.getElementById('btn-cadastrar-pedido'),
        btnAddItem:       document.getElementById('btn-add-item'),
        btnAddProjeto:    document.getElementById('btn-add-projeto'),

        titulo:         document.getElementById('titulo-novo-pedido'),
        tipoPedido:     document.getElementById('novo-tipo-pedido'),
        prioridade:     document.getElementById('novo-prioridade'),
        projeto:        document.getElementById('novo-projeto'),
        projetoRapido:  document.getElementById('novo-projeto-rapido'),
        descricao:      document.getElementById('novo-descricao'),
        secaoItens:     document.getElementById('secao-itens'),
        listaItens:     document.getElementById('lista-itens'),
        templateItem:   document.getElementById('template-item-pedido')
    };

    // === UTILITÁRIOS ===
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

    const labelTipo = t => ({ 'EQUIPAMENTO': 'Equipamento', 'MANUTENCAO': 'Manutenção' }[t] || t || '—');

    const formatarData = d => {
        if (!d) return '—';
        const dt = new Date(d);
        return isNaN(dt) ? d : dt.toLocaleDateString('pt-BR');
    };

    // === RENDERIZAÇÃO ===
    function renderizarTabela(lista) {
        if (!dom.tbody) return;
        dom.tbody.innerHTML = '';

        if (!lista.length) {
            dom.tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#a3aed0;padding:32px">Nenhum pedido encontrado</td></tr>';
            return;
        }

        lista.forEach(p => {
            const tr = document.createElement('tr');
            tr.className = 'linha-clicavel';
            tr.innerHTML = `
                <td>#${p.idPedido || '—'}</td>
                <td class="manut-txt-truncate">${p.descricao || '—'}</td>
                <td><strong>${labelTipo(p.tipoPedido)}</strong></td>
                <td>${p.nomeUsuarioSolicitante || '—'}</td>
                <td><span class="tag ${classePrioridade(p.prioridade)}">${p.prioridade || '—'}</span></td>
                <td><span class="tag ${classeStatus(p.status)}">${labelStatus(p.status)}</span></td>
                <td>${formatarData(p.dataPedido)}</td>
                <td class="acoes">
                    <button class="btn-editar" title="Detalhes">
                        <img src="/static/imagens/Pincel.png" alt="Ver">
                    </button>
                </td>
            `;

            tr.addEventListener('click', e => {
                if (e.target.closest('.acoes')) return;
                renderizarDetalhe(p);
                dom.painelDetalhes?.classList.add('aberto');
                dom.overlay?.classList.add('visivel');
            });

            dom.tbody.appendChild(tr);
        });
    }

    function renderizarDetalhe(p) {
        if (!dom.conteudoPainel) return;
        dom.conteudoPainel.innerHTML = `
            <div class="painel-header">
                <h2>Pedido #${p.idPedido}</h2>
            </div>
            <div class="painel-corpo card3">
                <div class="campo-detalhe"><strong>Tipo</strong><p>${labelTipo(p.tipoPedido)}</p></div>
                <div class="campo-detalhe"><strong>Solicitante</strong><p>${p.nomeUsuarioSolicitante || '—'}</p></div>
                <div class="campo-detalhe"><strong>Prioridade</strong><p>${p.prioridade || '—'}</p></div>
                <div class="campo-detalhe"><strong>Status</strong><p>${labelStatus(p.status)}</p></div>
                <div class="campo-detalhe"><strong>Data</strong><p>${formatarData(p.dataPedido)}</p></div>
                <div class="campo-detalhe"><strong>Descrição</strong><p>${p.descricao || '—'}</p></div>
            </div>
        `;
    }

    // === FECHAR MODAIS ===
    function fecharModais() {
        dom.modalEscolha?.classList.remove('visivel');
        dom.modalNovo?.classList.remove('visivel');
        dom.painelDetalhes?.classList.remove('aberto');
        dom.overlay?.classList.remove('visivel');
    }

    // === CARREGAR DADOS ===
    async function carregarPedidos() {
        try {
            const res = await fetch('/api/pedidos', {
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao carregar pedidos');
            const dados = await res.json();
            state.lista = Array.isArray(dados) ? dados : (dados.content || []);
            renderizarTabela(state.lista);
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    async function carregarProjetos() {
        try {
            const res = await fetch('/api/projetos/lista/todos', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) return;
            state.projetos = await res.json();
            preencherSelectProjetos();
        } catch (err) {
            // projetos é opcional — não bloqueia o cadastro
        }
    }

    async function carregarEquipamentos() {
        try {
            const res = await fetch('/api/equipamentos/modelos/select', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });
            if (!res.ok) throw new Error('Erro ao carregar equipamentos');
            state.equipamentos = await res.json();
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    function preencherSelectProjetos() {
        if (!dom.projeto) return;
        const atual = dom.projeto.value;
        dom.projeto.innerHTML = '<option value="">— Sem projeto vinculado —</option>';
        state.projetos.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.idProjeto;
            opt.textContent = p.nome;
            dom.projeto.appendChild(opt);
        });
        dom.projeto.value = atual;
    }

    // === ITENS DO PEDIDO ===
    function preencherSelectItem(select) {
        select.innerHTML = '<option value="">— Selecione —</option>';
        state.equipamentos.forEach(eq => {
            const opt = document.createElement('option');
            opt.value = eq.id;
            opt.textContent = eq.nome;
            select.appendChild(opt);
        });
    }

    function adicionarLinhaItem() {
        if (!dom.templateItem || !dom.listaItens) return;
        const clone = dom.templateItem.content.cloneNode(true);
        const linha = clone.querySelector('.item-pedido-linha');
        preencherSelectItem(linha.querySelector('.item-equipamento'));
        linha.querySelector('.btn-remover-item').addEventListener('click', () => linha.remove());
        dom.listaItens.appendChild(linha);
    }

    function toggleSecaoItens() {
        const ehEquip = dom.tipoPedido?.value === 'EQUIPAMENTO';
        if (dom.secaoItens) dom.secaoItens.style.display = ehEquip ? 'block' : 'none';
        if (ehEquip && dom.listaItens && dom.listaItens.children.length === 0) {
            adicionarLinhaItem();
        }
    }

    function resetarFormulario(tipo) {
        if (dom.tipoPedido) dom.tipoPedido.value = tipo || 'EQUIPAMENTO';
        if (dom.prioridade) dom.prioridade.value = 'MEDIA';
        if (dom.projeto) dom.projeto.value = '';
        if (dom.descricao) dom.descricao.value = '';
        if (dom.listaItens) dom.listaItens.innerHTML = '';
        if (dom.projetoRapido) { dom.projetoRapido.value = ''; dom.projetoRapido.style.display = 'none'; }
        if (dom.projeto) dom.projeto.style.display = '';
        if (dom.btnAddProjeto) dom.btnAddProjeto.textContent = '+';
        toggleSecaoItens();
    }

    async function abrirFormulario(tipo) {
        // Rebusca equipamentos e projetos para refletir cadastros recentes
        await Promise.all([carregarEquipamentos(), carregarProjetos()]);
        resetarFormulario(tipo);
        if (dom.titulo) {
            dom.titulo.textContent = tipo === 'MANUTENCAO'
                ? 'Cadastrar Pedido de Manutenção'
                : 'Cadastrar Pedido de Equipamento';
        }
        dom.modalEscolha?.classList.remove('visivel');
        dom.modalNovo?.classList.add('visivel');
    }

    // === EVENT LISTENERS ===
    // Abre a tela de escolha (dois cards)
    dom.btnNovo?.addEventListener('click', () => {
        dom.modalEscolha?.classList.add('visivel');
    });

    dom.btnEscolhaEquip?.addEventListener('click', () => abrirFormulario('EQUIPAMENTO'));
    dom.btnEscolhaManut?.addEventListener('click', () => abrirFormulario('MANUTENCAO'));

    dom.btnAddItem?.addEventListener('click', adicionarLinhaItem);

    // Botão "+" de projeto: alterna campo de texto e cria o projeto no banco
    dom.btnAddProjeto?.addEventListener('click', async () => {
        if (!dom.projetoRapido) return;

        // Primeiro clique: revela o campo de texto
        if (dom.projetoRapido.style.display === 'none') {
            dom.projetoRapido.style.display = 'block';
            dom.projeto.style.display = 'none';
            dom.btnAddProjeto.textContent = '✓';
            dom.projetoRapido.focus();
            return;
        }

        // Segundo clique: cria o projeto
        const nome = dom.projetoRapido.value.trim();
        if (!nome) {
            // Sem nome: apenas volta ao select (equivale a "sem projeto vinculado")
            dom.projetoRapido.style.display = 'none';
            dom.projeto.style.display = '';
            dom.btnAddProjeto.textContent = '+';
            return;
        }

        try {
            const res = await fetch('/api/projetos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionState.token}` },
                body: JSON.stringify({ nome })
            });
            if (!res.ok) throw new Error('Erro ao criar projeto');
            const novo = await res.json();

            state.projetos.push(novo);
            preencherSelectProjetos();
            dom.projeto.value = novo.idProjeto;

            dom.projetoRapido.value = '';
            dom.projetoRapido.style.display = 'none';
            dom.projeto.style.display = '';
            dom.btnAddProjeto.textContent = '+';
            mostrarToast('Projeto criado e vinculado!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnCadastrar?.addEventListener('click', async () => {
        const tipoPedido = dom.tipoPedido?.value || 'EQUIPAMENTO';
        const descricao = dom.descricao?.value?.trim();
        const prioridade = dom.prioridade?.value || 'MEDIA';
        const idProjeto = dom.projeto?.value ? parseInt(dom.projeto.value) : null;

        if (!descricao || descricao.length < 10) {
            mostrarToast('A descrição deve ter no mínimo 10 caracteres', 'ERROR');
            return;
        }

        const payload = {
            idUsuarioSolicitante: sessionState.user?.idUsuario,
            tipoPedido,
            descricao,
            prioridade,
            idProjeto
        };

        // Coleta os itens apenas para pedidos de equipamento
        if (tipoPedido === 'EQUIPAMENTO') {
            const itens = [];
            dom.listaItens?.querySelectorAll('.item-pedido-linha').forEach(linha => {
                const idEquipamento = linha.querySelector('.item-equipamento')?.value;
                const quantidade = parseInt(linha.querySelector('.item-quantidade')?.value) || 1;
                if (idEquipamento) {
                    itens.push({ idEquipamento: parseInt(idEquipamento), quantidade });
                }
            });

            if (itens.length === 0) {
                mostrarToast('Adicione ao menos um equipamento ao pedido', 'ERROR');
                return;
            }
            payload.itens = itens;
        }

        try {
            const res = await fetch('/api/pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionState.token}` },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Erro ao criar pedido');
            await carregarPedidos();
            fecharModais();
            mostrarToast('Pedido criado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.filtro?.addEventListener('change', () => {
        const valor = dom.filtro.value;
        if (valor === 'TODOS') {
            renderizarTabela(state.lista);
        } else {
            renderizarTabela(state.lista.filter(p => p.status === valor));
        }
    });

    document.querySelectorAll('.fechar-modal, .fechar-modal-x, #fechar-painel, #overlay').forEach(el => {
        el?.addEventListener('click', fecharModais);
    });

    // === INICIALIZAÇÃO ===
    if (dom.spanNome) dom.spanNome.textContent = sessionState.user?.nome || 'Usuário';
    if (dom.pAcesso) dom.pAcesso.textContent = sessionState.user?.perfis?.join(', ') || 'Usuário';

    await Promise.all([carregarPedidos(), carregarProjetos(), carregarEquipamentos()]);
});
