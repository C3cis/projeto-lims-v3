// === EQUIPAMENTOS ===
// Página para gerenciar equipamentos (unidades e modelos)

document.addEventListener('DOMContentLoaded', async () => {
    if (!sessionState.redirecionarSeNaoLogado()) return;

    const isAdmin = sessionState.eAdmin();

    // === ESTADO ===
    const state = {
        equipamentos: [],
        modelos: [],
        localizacoes: [],
        fornecedores: [],
        selecionado: null
    };

    // === DOM ===
    const dom = {
        // Header
        spanNome: document.querySelector('.nome-usuario'),
        pAcesso: document.querySelector('.informacoes-usuario p'),

        // Tabela principal
        tbody: document.querySelector('tbody'),
        overlay: document.getElementById('overlay'),
        filtroStatus: document.getElementById('Pesquisa'),
        toastContainer: document.getElementById('toast-container'),

        // Painéis
        painelDetalhes: document.getElementById('painel-detalhes'),
        modalEscolha: document.getElementById('modal-escolha-cadastro'),
        modalIndividual: document.getElementById('modal-cadastro-individual'),
        modalLote: document.getElementById('modal-cadastro-lote'),
        modalEditar: document.getElementById('modal-editar-equipamento'),
        modalInativar: document.getElementById('modal-inativar-equipamento'),

        // Botões
        btnNovo: document.getElementById('btn-novo'),
        btnIndividual: document.getElementById('btn-cadastro-individual'),
        btnLote: document.getElementById('btn-cadastro-lote'),
        btnSalvarIndividual: document.getElementById('btn-cadastar-individual'),
        btnSalvarLote: document.getElementById('btn-cadastrar-lote'),
        btnSalvarEdicao: document.getElementById('btn-salvar'),
        btnConfirmarInativacao: document.getElementById('btn-inativar'),

        // Formulário Individual (cria EQUIPAMENTO_MODELO_07)
        formIndividual: {
            nome:        document.getElementById('novo-indiv-nome'),
            modeloTxt:   document.getElementById('novo-indiv-modelo-txt'),
            fabricante:  document.getElementById('novo-indiv-fabricante'),
            tipo:        document.getElementById('novo-indiv-tipo'),
            localizacao: document.getElementById('novo-indiv-localizacao'),
            descricao:   document.getElementById('novo-indiv-descricao')
        },

        // Formulário Lote (cria EQUIPAMENTO_MODELO_07 + N unidades)
        formLote: {
            nome:       document.getElementById('novo-lote-nome'),
            modeloTxt:  document.getElementById('novo-lote-modelo-txt'),
            fabricante: document.getElementById('novo-lote-fabricante'),
            tipo:       document.getElementById('novo-lote-tipo'),
            localizacao:document.getElementById('novo-lote-localizacao'),
            descricao:  document.getElementById('novo-lote-descricao'),
            quantidade: document.getElementById('novo-lote-quantidade')
        },

        // Formulário Edição (edita o MODELO de equipamento)
        formEdicao: {
            id: document.getElementById('edit-equip-id'),
            nome: document.getElementById('edit-equip-nome'),
            modelo: document.getElementById('edit-equip-modelo'),
            fabricante: document.getElementById('edit-equip-fabricante'),
            tipo: document.getElementById('edit-equip-tipo'),
            localizacao: document.getElementById('edit-equip-localizacao'),
            fornecedor: document.getElementById('edit-equip-fornecedor'),
            descricao: document.getElementById('edit-equip-descricao'),
            dataCriacao: document.getElementById('edit-equip-data-criacao'),
            dataAtualizacao: document.getElementById('edit-equip-data-atualizacao')
        },

        // Painel de detalhes
        detalhes: {
            numeroSerie: document.getElementById('detalhe-numero-serie'),
            nome: document.getElementById('detalhe-nome'),
            modelo: document.getElementById('detalhe-modelo'),
            fabricante: document.getElementById('detalhe-fabricante'),
            tipo: document.getElementById('detalhe-tipo'),
            localizacao: document.getElementById('detalhe-localizacao'),
            descricao: document.getElementById('detalhe-descricao'),
            fornecedor: document.getElementById('detalhe-fornecedor'),
            usuarioCriacao: document.getElementById('detalhe-usuario-criacao'),
            dataCriacao: document.getElementById('detalhe-data-criacao'),
            dataAtualizacao: document.getElementById('detalhe-data-atualizacao')
        }
    };

    // Aplicar permissões
    if (!isAdmin) {
        if (dom.btnNovo) dom.btnNovo.style.display = 'none';
        document.querySelectorAll('.acoes').forEach(el => el.style.display = 'none');
    }

    // === RENDERIZAÇÃO ===
    function renderizarTabela(lista) {
        if (!dom.tbody) return;
        dom.tbody.innerHTML = '';

        lista.forEach(eq => {
            const tr = document.createElement('tr');
            tr.className = 'linha-clicavel';
            tr.innerHTML = `
                <td><strong>${eq.nome || '—'}</strong></td>
                <td>${eq.fabricante || '—'}</td>
                <td><strong>${eq.tipo || '—'}</strong></td>
                <td>${eq.nomeLocalizacao || '—'}</td>
                <td style="text-align:center">${eq.totalEquipamentosUnidades ?? '0'}</td>
                <td>${eq.dataCriacao || '—'}</td>
                ${isAdmin ? `<td class="acoes">
                    <button class="btn-editar" title="Ver detalhes"><img src="/static/imagens/Pincel.png" alt="Detalhes"></button>
                </td>` : '<td></td>'}
            `;

            tr.addEventListener('click', (e) => {
                if (!e.target.closest('.acoes')) {
                    state.selecionado = eq;
                    renderizarDetalhes(eq);
                    dom.painelDetalhes?.classList.add('aberto');
                    dom.overlay?.classList.add('visivel');
                }
            });

            if (isAdmin) {
                const btnEditar = tr.querySelector('.btn-editar');
                const btnInativar = tr.querySelector('.btn-inativar');

                btnEditar?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    abrirModalEdicao(eq);
                });

                btnInativar?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    abrirModalInativacao(eq);
                });
            }

            dom.tbody.appendChild(tr);
        });
    }

    function renderizarDetalhes(eq) {
        // eq é um EquipamentoModeloResponseDTO (modelo não possui número de série)
        const d = dom.detalhes;
        d.numeroSerie.textContent = eq.numeroSerie || '—';
        d.nome.textContent = eq.nome || '—';
        d.modelo.textContent = eq.modelo || '—';
        d.fabricante.textContent = eq.fabricante || '—';
        d.tipo.textContent = eq.tipo || '—';
        d.localizacao.textContent = eq.nomeLocalizacao || '—';
        d.descricao.textContent = eq.descricao || '—';
        d.fornecedor.textContent = eq.nomeFornecedor || '—';
        d.usuarioCriacao.textContent = eq.idUsuarioCriacao || '—';
        d.dataCriacao.textContent = eq.dataCriacao || '—';
        d.dataAtualizacao.textContent = eq.dataAtualizacao || '—';
    }

    // === MODAL EDIÇÃO (MODELO de equipamento) ===
    async function abrirModalEdicao(eq) {
        try {
            // Faz GET /equipamentos/:id e aguarda o retorno antes de abrir o modal
            const res = await fetch(`/api/equipamentos/modelos/${eq.idEquipamento}`, {
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });

            if (!res.ok) throw new Error('Erro ao carregar dados do equipamento');

            const dados = await res.json();
            const f = dom.formEdicao;

            // Preenche os inputs de texto
            f.id.value = dados.idEquipamento || '';
            f.nome.value = dados.nome || '';
            f.modelo.value = dados.modelo || '';
            f.fabricante.value = dados.fabricante || '';
            f.tipo.value = dados.tipo || '';
            f.descricao.value = dados.descricao || '';

            // Seleciona a opção correta nos selects
            f.localizacao.value = dados.idLocalizacaoPadrao != null ? String(dados.idLocalizacaoPadrao) : '';
            f.fornecedor.value = dados.idFornecedor != null ? String(dados.idFornecedor) : '';

            // Campos gerados pelo banco — apenas exibição
            f.dataCriacao.value = dados.dataCriacao || '—';
            f.dataAtualizacao.value = dados.dataAtualizacao || '—';

            if (dom.modalEditar) dom.modalEditar.classList.add('visivel');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    function abrirModalInativacao(eq) {
        state.selecionado = eq;
        if (dom.modalInativar) dom.modalInativar.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    }

    // === FECHAR MODAIS ===
    function fecharModais() {
        if (dom.modalEscolha) dom.modalEscolha.style.display = 'none';
        if (dom.modalIndividual) dom.modalIndividual.style.display = 'none';
        if (dom.modalLote) dom.modalLote.style.display = 'none';
        if (dom.modalInativar) dom.modalInativar.style.display = 'none';
        dom.modalEditar?.classList.remove('visivel');
        dom.painelDetalhes?.classList.remove('aberto');
        dom.overlay?.classList.remove('visivel');
        document.body.classList.remove('modal-aberto');
    }

    // === CARREGAR DADOS (lista MODELOS de equipamento) ===
    async function carregarDados() {
        try {
            const res = await fetch('/api/equipamentos/modelos/lista/todos', {
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${sessionState.token}` }
            });

            if (!res.ok) throw new Error('Erro ao carregar equipamentos');

            const dados = await res.json();
            // /lista/todos retorna array; /modelos (paginado) retornaria { content: [...] }
            state.equipamentos = Array.isArray(dados) ? dados : (dados.content || []);
            renderizarTabela(state.equipamentos);
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    async function carregarDropdowns() {
        try {
            const headers = { 'Authorization': `Bearer ${sessionState.token}` };

            const [modelos, localizacoes, fornecedores] = await Promise.all([
                fetch('/api/dropdowns/modelos', { headers }).then(r => r.json()),
                fetch('/api/dropdowns/localizacoes', { headers }).then(r => r.json()),
                fetch('/api/fornecedores/lista/todos', { headers }).then(r => r.ok ? r.json() : [])
            ]);

            state.modelos = modelos;
            state.localizacoes = localizacoes;
            state.fornecedores = Array.isArray(fornecedores) ? fornecedores : [];

            preencherSelects();
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    }

    function preencherSelects() {
        // Popula selects de localização com dados do banco (sobrescreve as opções estáticas)
        [dom.formIndividual.localizacao, dom.formLote.localizacao, dom.formEdicao.localizacao].forEach(select => {
            if (select && state.localizacoes.length > 0) {
                select.innerHTML = '<option value="">— Selecione —</option>';
                state.localizacoes.forEach(l => {
                    const option = document.createElement('option');
                    option.value = l.id;
                    option.textContent = l.nome;
                    select.appendChild(option);
                });
            }
        });

        // Fornecedor (apenas no formulário de edição)
        if (dom.formEdicao.fornecedor) {
            dom.formEdicao.fornecedor.innerHTML = '<option value="">— Selecione —</option>';
            state.fornecedores.forEach(forn => {
                const option = document.createElement('option');
                option.value = forn.idFornecedor;
                option.textContent = forn.nome;
                dom.formEdicao.fornecedor.appendChild(option);
            });
        }
    }

    // === EVENT LISTENERS ===

    dom.btnNovo?.addEventListener('click', () => {
        if (dom.modalEscolha) dom.modalEscolha.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    });

    dom.btnIndividual?.addEventListener('click', () => {
        if (dom.modalEscolha) dom.modalEscolha.style.display = 'none';
        if (dom.modalIndividual) dom.modalIndividual.style.display = 'block';
    });

    dom.btnLote?.addEventListener('click', () => {
        if (dom.modalEscolha) dom.modalEscolha.style.display = 'none';
        if (dom.modalLote) dom.modalLote.style.display = 'block';
    });

    dom.btnSalvarIndividual?.addEventListener('click', async () => {
        const nome = dom.formIndividual.nome?.value?.trim();
        const modeloTxt = dom.formIndividual.modeloTxt?.value?.trim();
        const fabricante = dom.formIndividual.fabricante?.value?.trim();
        const tipo = dom.formIndividual.tipo?.value?.trim();
        const idLocalizacao = dom.formIndividual.localizacao?.value;
        const descricao = dom.formIndividual.descricao?.value?.trim();

        if (!nome) {
            mostrarToast('O campo Nome é obrigatório', 'ERROR');
            return;
        }

        try {
            const res = await fetch('/api/equipamentos/modelos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    nome,
                    modelo: modeloTxt || null,
                    fabricante: fabricante || null,
                    tipo: tipo || null,
                    descricao: descricao || null,
                    idLocalizacaoPadrao: idLocalizacao ? parseInt(idLocalizacao) : null,
                    // "Individual" = 1 unidade (criada automaticamente pelo backend)
                    quantidadeUnidades: 1
                })
            });

            if (!res.ok) throw new Error('Erro ao cadastrar modelo de equipamento');

            await carregarDados();
            fecharModais();
            mostrarToast('Equipamento cadastrado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnSalvarLote?.addEventListener('click', async () => {
        const nome      = dom.formLote.nome?.value?.trim();
        const modeloTxt = dom.formLote.modeloTxt?.value?.trim();
        const fabricante= dom.formLote.fabricante?.value?.trim();
        const tipo      = dom.formLote.tipo?.value?.trim();
        const idLocalizacao = dom.formLote.localizacao?.value;
        const descricao = dom.formLote.descricao?.value?.trim();
        const quantidade = parseInt(dom.formLote.quantidade?.value) || 0;

        if (!nome) {
            mostrarToast('O campo Nome é obrigatório', 'ERROR');
            return;
        }
        if (quantidade <= 0) {
            mostrarToast('Informe uma quantidade válida (mínimo 1)', 'ERROR');
            return;
        }

        try {
            // Cria o modelo + N unidades de uma vez (unidades criadas pelo backend)
            const resModelo = await fetch('/api/equipamentos/modelos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    nome,
                    modelo: modeloTxt || null,
                    fabricante: fabricante || null,
                    tipo: tipo || null,
                    descricao: descricao || null,
                    idLocalizacaoPadrao: idLocalizacao ? parseInt(idLocalizacao) : null,
                    quantidadeUnidades: quantidade
                })
            });

            if (!resModelo.ok) throw new Error('Erro ao cadastrar modelo de equipamento');

            await carregarDados();
            fecharModais();
            mostrarToast(`Modelo "${nome}" cadastrado com ${quantidade} unidade(s)!`, 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnSalvarEdicao?.addEventListener('click', async () => {
        const f = dom.formEdicao;
        const id = f.id.value;
        const nome = f.nome.value?.trim();

        if (!id || !nome) {
            mostrarToast('O campo Nome é obrigatório', 'ERROR');
            return;
        }

        try {
            // PUT /equipamentos/:id — atualiza o MODELO
            const res = await fetch(`/api/equipamentos/modelos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    nome,
                    modelo: f.modelo.value?.trim() || null,
                    fabricante: f.fabricante.value?.trim() || null,
                    tipo: f.tipo.value || null,
                    descricao: f.descricao.value?.trim() || null,
                    idLocalizacaoPadrao: f.localizacao.value ? parseInt(f.localizacao.value) : null,
                    idFornecedor: f.fornecedor.value ? parseInt(f.fornecedor.value) : null
                })
            });

            if (!res.ok) throw new Error('Erro ao atualizar equipamento');

            await carregarDados();
            fecharModais();
            mostrarToast('Equipamento atualizado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnConfirmarInativacao?.addEventListener('click', async () => {
        if (!state.selecionado) {
            mostrarToast('Nenhum equipamento selecionado', 'ERROR');
            return;
        }

        try {
            const res = await fetch(`/api/equipamentos/unidades/${state.selecionado.idUnidade}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${sessionState.token}`
                },
                body: JSON.stringify({
                    status: 'INATIVO',
                    idEquipamento: state.selecionado.idEquipamento,
                    numeroSerie: state.selecionado.numeroSerie
                })
            });

            if (!res.ok) throw new Error('Erro ao inativar equipamento');

            await carregarDados();
            fecharModais();
            mostrarToast('Equipamento inativado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.filtroStatus?.addEventListener('change', () => {
        const filtro = dom.filtroStatus.value;
        if (filtro === 'TODOS') {
            renderizarTabela(state.equipamentos);
        } else {
            renderizarTabela(state.equipamentos.filter(eq => eq.status === filtro));
        }
    });

    document.querySelectorAll('.fechar-modal, .fechar-modal-x, #fechar-painel, #overlay').forEach(el => {
        el?.addEventListener('click', fecharModais);
    });

    // === BOTÕES "+" — toggle campo de texto para nova opção ===
    document.querySelectorAll('.btn-adicionar').forEach(btn => {
        btn.addEventListener('click', () => {
            const alvoId = btn.dataset.alvo;
            const select = document.getElementById(alvoId);
            const inputRapido = document.getElementById(alvoId + '-rapido');
            if (!select || !inputRapido) return;

            if (inputRapido.style.display === 'none') {
                inputRapido.style.display = 'block';
                select.style.display = 'none';
                btn.textContent = '✓';
                inputRapido.focus();
            } else {
                const novoValor = inputRapido.value.trim();
                if (novoValor) {
                    const opt = document.createElement('option');
                    opt.value = novoValor;
                    opt.textContent = novoValor;
                    select.appendChild(opt);
                    select.value = novoValor;
                }
                inputRapido.value = '';
                inputRapido.style.display = 'none';
                select.style.display = '';
                btn.textContent = '+';
            }
        });
    });

    // === INICIALIZAÇÃO ===
    dom.spanNome.textContent = sessionState.user?.nome || 'Usuário';
    dom.pAcesso.textContent = sessionState.user?.perfis?.join(', ') || 'Usuário';

    await Promise.all([carregarDados(), carregarDropdowns()]);
});