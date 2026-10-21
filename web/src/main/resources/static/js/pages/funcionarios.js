import { apiFetch } from '../shared/apiService.js';
import { configurarModais } from '../shared/modalUtils.js';
import { mostrarToast } from '../shared/authService.js';
import { sessionState } from '../shared/authService.js';

document.addEventListener('DOMContentLoaded', async () => {
    const dom = {
        spanNome: document.querySelector('.nome-usuario'),
        pAcesso: document.querySelector('.informacoes-usuario p'),
        tbody: document.querySelector('table tbody'),
        overlay: document.getElementById('overlay'),
        filtro: document.getElementById('Pesquisa'),
        painelDetalhes: document.getElementById('painel-detalhes'),
        modalNovo: document.getElementById('modal-novo'),
        modalEditar: document.getElementById('modal-editar'),
        modalInativar: document.getElementById('modal-inativar'),
        btnNovo: document.getElementById('btn-novo'),
        btnCadastrar: document.getElementById('btn-cadastrar'),
        btnSalvar: document.getElementById('btn-salvar'),
        btnInativar: document.getElementById('btn-inativar'),
        formNovo: {
            nome: document.getElementById('novo-usuario-nome'),
            email: document.getElementById('novo-usuario-email'),
            senha: document.getElementById('novo-usuario-senha'),
            perfil: document.getElementById('novo-usuario-perfil')
        },
        formEdit: {
            id: document.getElementById('edit-id'),
            nome: document.getElementById('edit-usuario-nome'),
            email: document.getElementById('edit-usuario-email'),
            status: document.getElementById('edit-usuario-status'),
            checkboxAdmin: document.getElementById('edit-perfil-admin'),
            checkboxTec: document.getElementById('edit-perfil-tecnico')
        },
        detalhe: {
            nome: document.getElementById('detalhe-nome'),
            email: document.getElementById('detalhe-email'),
            perfis: document.getElementById('detalhe-perfis'),
            status: document.getElementById('detalhe-status'),
            dataCriacao: document.getElementById('detalhe-data-criacao'),
            ultimaAtualizacao: document.getElementById('detalhe-ultima-atualizacao')
        }
    };

    if (!isAdmin && dom.btnNovo) dom.btnNovo.style.display = 'none';

    // Configura o fechamento genérico de modais
    const { fecharTudo } = configurarModais(() => { state.selecionado = null; });

    function renderizarTabela(lista) {
        if (!dom.tbody) return;
        dom.tbody.innerHTML = '';

        if (!lista.length) {
            dom.tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#a3aed0;padding:32px">Nenhum funcionário cadastrado</td></tr>';
            return;
        }

        lista.forEach(u => {
            const perfisTexto = (u.perfis?.length) ? u.perfis.map(labelPerfil).join(', ') : 'Técnico';
            const tr = document.createElement('tr');
            tr.className = 'linha-clicavel';
            tr.innerHTML = `
                <td><strong>${u.nome || '—'}</strong></td>
                <td>${u.email || '—'}</td>
                <td><span class="tag">${perfisTexto}</span></td>
                <td class="acoes">
                    <button class="btn-editar" data-id="${u.idUsuario}" title="Editar">
                        <img src="../../imagens/Pincel.png" alt="Editar">
                    </button>
                    <button class="btn-inativar-linha" data-id="${u.idUsuario}" title="Inativar">
                        <img src="../../imagens/olho.png" alt="Inativar">
                    </button>
                </td>
            `;

            tr.addEventListener('click', (e) => {
                if (e.target.closest('.acoes')) return;
                state.selecionado = u;
                renderizarDetalhes(u);
                dom.painelDetalhes?.classList.add('aberto');
                dom.overlay?.classList.add('visivel');
            });

            tr.querySelector('.btn-editar')?.addEventListener('click', (e) => {
                e.stopPropagation();
                abrirModalEdicao(u);
            });

            tr.querySelector('.btn-inativar-linha')?.addEventListener('click', (e) => {
                e.stopPropagation();
                state.selecionado = u;
                if (dom.modalInativar) dom.modalInativar.style.display = 'block';
                dom.overlay?.classList.add('visivel');
            });

            dom.tbody.appendChild(tr);
        });
    }

    function renderizarDetalhes(u) {
        if (dom.detalhe.nome) dom.detalhe.nome.textContent = u.nome || '—';
        if (dom.detalhe.email) dom.detalhe.email.textContent = u.email || '—';
        if (dom.detalhe.perfis) dom.detalhe.perfis.textContent = u.perfis?.length ? u.perfis.map(labelPerfil).join(', ') : 'Técnico';
        if (dom.detalhe.status) dom.detalhe.status.textContent = u.ativo ? 'Ativo' : 'Inativo';
        if (dom.detalhe.dataCriacao) dom.detalhe.dataCriacao.textContent = u.dataCriacao || '—';
        if (dom.detalhe.ultimaAtualizacao) dom.detalhe.ultimaAtualizacao.textContent = u.dataAtualizacao || '—';
    }

    function abrirModalEdicao(u) {
        if (dom.formEdit.id) dom.formEdit.id.value = u.idUsuario || '';
        if (dom.formEdit.nome) dom.formEdit.nome.value = u.nome || '';
        if (dom.formEdit.email) dom.formEdit.email.value = u.email || '';
        if (dom.formEdit.status) dom.formEdit.status.value = u.ativo ? 'true' : 'false';
        if (dom.formEdit.checkboxAdmin) dom.formEdit.checkboxAdmin.checked = (u.perfis || []).includes('ADMIN');
        if (dom.formEdit.checkboxTec) dom.formEdit.checkboxTec.checked = (u.perfis || []).includes('TECNICO');
        if (dom.modalEditar) dom.modalEditar.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    }

    async function carregarUsuarios() {
        try {
            const dados = await apiFetch('/api/funcionarios');
            state.usuarios = Array.isArray(dados) ? dados : (dados.funcionarios || []);
            renderizarTabela(state.usuarios);
        } catch (err) {
            console.error(err.message);
        }
    }

    // Ações de Botões da Tela
    dom.btnNovo?.addEventListener('click', () => {
        if (dom.modalNovo) dom.modalNovo.style.display = 'block';
        dom.overlay?.classList.add('visivel');
    });

    dom.btnCadastrar?.addEventListener('click', async () => {
        const nome = dom.formNovo.nome?.value?.trim();
        const email = dom.formNovo.email?.value?.trim();
        const senha = dom.formNovo.senha?.value;
        const perfil = dom.formNovo.perfil?.value;

        if (!nome || !email || !senha || !perfil) {
            mostrarToast('Preencha todos os campos obrigatórios', 'ERROR');
            return;
        }

        try {
            await apiFetch('/api/usuarios', {
                method: 'POST',
                body: JSON.stringify({ nome, email, senha, perfil, ativo: true })
            });
            await carregarUsuarios();
            fecharTudo();
            mostrarToast('Funcionário cadastrado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnSalvar?.addEventListener('click', async () => {
        const id = dom.formEdit.id?.value;
        const nome = dom.formEdit.nome?.value?.trim();
        const email = dom.formEdit.email?.value?.trim();

        if (!id || !nome || !email) {
            mostrarToast('Preencha os campos obrigatórios', 'ERROR');
            return;
        }

        try {
            await apiFetch(`/api/usuarios/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ nome, email })
            });
            await carregarUsuarios();
            fecharTudo();
            mostrarToast('Funcionário atualizado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.btnInativar?.addEventListener('click', async () => {
        if (!state.selecionado) return;
        try {
            await apiFetch(`/api/usuarios/${state.selecionado.idUsuario}/inativar`, { method: 'PATCH' });
            await carregarUsuarios();
            fecharTudo();
            mostrarToast('Funcionário inativado com sucesso!', 'SUCCESS');
        } catch (err) {
            mostrarToast(err.message, 'ERROR');
        }
    });

    dom.filtro?.addEventListener('change', () => {
        const filtro = dom.filtro.value; // Ex: 'ADMIN', 'TECNICO' ou 'Todos'

        if (!filtro || filtro === 'Todos') {
            renderizarTabela(state.usuarios);
            return;
        }

        // Filtra comparando com o campo "acesso" do seu JSON
        const filtrados = state.usuarios.filter(u => {
            const acessoUsuario = (u.acesso || '').toUpperCase();
            // Mapeia ADMIN para Administrador e TECNICO para Técnico se necessário
            if (filtro === 'ADMIN') return acessoUsuario.includes('ADMIN');
            if (filtro === 'TECNICO') return acessoUsuario.includes('TÉCNICO') || acessoUsuario.includes('TECNICO') || acessoUsuario.includes('OPERADOR');
            return false;
        });

        renderizarTabela(filtrados);
    });

    // Inicialização de dados do usuário logado
    if (dom.spanNome) dom.spanNome.textContent = window.sessionState?.user?.nome || 'Usuário';
    if (dom.pAcesso) dom.pAcesso.textContent = window.sessionState?.user?.perfis?.join(', ') || 'Usuário';

    await carregarUsuarios();
});