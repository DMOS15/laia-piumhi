const nomeArea = document.querySelector('#nome-area');
const statusArea = document.querySelector('#status-area');
const atividadesContainer = document.querySelector('#atividades-container');
const registrosFiltrados = document.querySelectorAll('.filtros select');
const ordenacaoAtividades = document.querySelector('#ordenacao-atividades');

let atividades = [];

const camposFiltro = {
    'filtro-atividade': ['atividade'],
    'filtro-aspecto': ['aspecto'],
    'filtro-impacto': ['impacto'],
    'filtro-significancia': ['significancia', 'significância', 'significancia inicial', 'significância inicial', 'significancia final', 'significância final'],
    'filtro-frequencia': ['frequencia', 'frequência'],
    'filtro-severidade': ['severidade'],
    'filtro-probabilidade': ['probabilidade'],
    'filtro-frequencia-residual': ['frequencia residual', 'frequência residual'],
    'filtro-severidade-residual': ['severidade residual'],
    'filtro-probabilidade-residual': ['probabilidade residual']
};

const aliasesCampos = {
    area: ['area', 'área'],
    perspectivaCicloVida: ['perspectiva ciclo de vida', 'perspectivaCicloVida'],
    unidadeFabril: ['unidade fabril', 'unidadeFabril'],
    atividade: ['atividade'],
    aspecto: ['aspecto'],
    impacto: ['impacto'],
    significancia: ['significancia', 'significância', 'significancia inicial', 'significância inicial', 'significancia final', 'significância final'],
    frequencia: ['frequencia', 'frequência'],
    severidade: ['severidade'],
    probabilidade: ['probabilidade'],
    rankingInicial: ['ranking inicial', 'ranking_inicial', 'rankingInicial'],
    significanciaInicial: ['significancia inicial', 'significância inicial', 'significancia', 'significância'],
    significanciaFinal: ['significancia final', 'significância final'],
    prevencao: ['prevencao', 'prevenção'],
    monitoramento: ['monitoramento'],
    mitigacao: ['mitigacao', 'mitigação'],
    frequenciaResidual: ['frequencia residual', 'frequência residual'],
    severidadeResidual: ['severidade residual'],
    probabilidadeResidual: ['probabilidade residual'],
    rankingFinal: ['ranking final', 'ranking_final', 'rankingFinal'],
    objetivosMetasProgramas: ['objetivos metas e programas', 'objetivosMetasProgramas', 'objetivos', 'metas', 'programas']
};

function normalizarChave(valor) {
    return String(valor)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

function obterValor(registro, nomes) {
    const chaves = Object.keys(registro);
    const chaveEncontrada = chaves.find(chave =>
        nomes.some(nome => normalizarChave(nome) === normalizarChave(chave))
    );

    return chaveEncontrada ? registro[chaveEncontrada] : '';
}

function textoValor(valor) {
    if (valor === null || valor === undefined || valor === '') {
        return 'Não informado';
    }

    if (Array.isArray(valor)) {
        return valor.join(', ');
    }

    if (typeof valor === 'object') {
        return Object.values(valor).join(', ');
    }

    return String(valor);
}

function valorCampo(registro, campo) {
    return obterValor(registro, aliasesCampos[campo]);
}

function valorParaFiltro(registro, nomes) {
    if (nomes.length > 1 && nomes.includes('prevencao')) {
        return [
            valorCampo(registro, 'prevencao'),
            valorCampo(registro, 'monitoramento'),
            valorCampo(registro, 'mitigacao')
        ].map(textoValor).join(' | ');
    }

    return textoValor(obterValor(registro, nomes));
}

function valoresDisponiveisParaFiltro(nomes) {
    if (nomes.includes('significancia final')) {
        return atividades.flatMap(registro => [
            textoValor(valorCampo(registro, 'significanciaInicial')),
            textoValor(valorCampo(registro, 'significanciaFinal'))
        ]);
    }

    if (nomes.length > 1 && nomes.includes('prevencao')) {
        return atividades.flatMap(registro => [
            textoValor(valorCampo(registro, 'prevencao')),
            textoValor(valorCampo(registro, 'monitoramento')),
            textoValor(valorCampo(registro, 'mitigacao'))
        ]);
    }

    return atividades.map(registro => valorParaFiltro(registro, nomes));
}

function criarOpcoesFiltros() {
    Object.entries(camposFiltro).forEach(([id, nomes]) => {
        const select = document.querySelector(`#${id}`);
        const valores = [...new Set(valoresDisponiveisParaFiltro(nomes))]
            .filter(valor => valor !== 'Não informado')
            .sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));

        valores.forEach(valor => {
            const opcao = document.createElement('option');
            opcao.value = valor;
            opcao.textContent = valor;
            select.appendChild(opcao);
        });
    });
}

function criarCampo(titulo, valor, classe = '') {
    const item = document.createElement('div');
    item.className = `detalhe-item ${classe}`.trim();

    const rotulo = document.createElement('dt');
    rotulo.textContent = titulo;
    const conteudo = document.createElement('dd');
    conteudo.textContent = formatarNumero(textoValor(valor));

    item.append(rotulo, conteudo);
    return item;
}

function criarCampoRankingFinal(registro) {
    const rankingInicial = valorCampo(registro, 'rankingInicial');
    const rankingFinal = valorCampo(registro, 'rankingFinal');
    const comparacao = compararRanking(rankingInicial, rankingFinal);
    const item = criarCampo('Ranking Final', valorCampo(registro, 'rankingFinal'), 'ranking-destaque ranking-final');
    const conteudo = item.querySelector('dd');
    if (!comparacao) return item;

    const rankingFormatado = formatarNumero(textoValor(rankingFinal));
    const badge = document.createElement('span');
    badge.className = `ranking-badge ranking-badge-${comparacao.tipo}`;
    badge.textContent = `${rankingFormatado} ${comparacao.icone}`;

    const descricao = document.createElement('span');
    descricao.className = 'ranking-descricao';
    descricao.textContent = comparacao.mensagem;

    conteudo.replaceChildren(badge, descricao);
    conteudo.classList.add(`ranking-${comparacao.tipo}`);
    conteudo.style.setProperty('--ranking-cor', comparacao.cor);
    conteudo.title = comparacao.mensagem;

    let textoVariacao = '';
    if (comparacao.tipo !== 'igual') {
        const variacao = document.createElement('span');
        variacao.className = 'ranking-variacao';
        const rotulo = comparacao.tipo === 'melhorou' ? 'Redução' : 'Aumento';
        variacao.textContent = comparacao.percentualVariacao === null
            ? `${rotulo}: não aplicável (Ranking Inicial igual a zero)`
            : `${rotulo}: ${formatarNumero(comparacao.percentualVariacao)}%`;
        textoVariacao = variacao.textContent;
        conteudo.appendChild(variacao);
    }
    conteudo.setAttribute('aria-label', `${rankingFormatado}. ${comparacao.icone}. ${comparacao.mensagem}${textoVariacao ? ` ${textoVariacao}` : ''}`);
    return item;
}

function criarGrupo(titulo, campos, registro) {
    const grupo = document.createElement('section');
    grupo.className = 'detalhe-grupo';

    const subtitulo = document.createElement('h3');
    subtitulo.textContent = titulo;
    const lista = document.createElement('dl');
    lista.className = 'detalhes-lista';

    campos.forEach(([rotulo, campo, classe]) => lista.appendChild(criarCampo(rotulo, valorCampo(registro, campo), classe)));
    grupo.append(subtitulo, lista);
    return grupo;
}


const ICONES = {
    ruido: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    oleo: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    agua: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    energia: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
    residuo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    fogo: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-3 2-4 4-4 6-1-1-2-2-2-4-2 2-4 5-4 8a7 7 0 0 0 7 7z"/>',
    emissao: '<path d="M4 16h11a3 3 0 1 0-3-3M4 11h8a3 3 0 1 0-3-3M4 21h14a3 3 0 1 1-3 3" transform="translate(0 -3)"/>',
    folha: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19 13 11"/>'
};

function escolherIcone(registro) {
    const t = normalizarChave(textoValor(valorCampo(registro, 'aspecto')) + ' ' + textoValor(valorCampo(registro, 'impacto')));
    if (/ruido|barulho|sonor/.test(t)) return 'ruido';
    if (/oleo|diesel|combustivel|graxa|lubrific|derram|vazament/.test(t)) return 'oleo';
    if (/agua|efluente|hidric|esgoto/.test(t)) return 'agua';
    if (/energia|eletric/.test(t)) return 'energia';
    if (/resid|lixo|descarte|aterro|sucata/.test(t)) return 'residuo';
    if (/incendi|explos|fogo|combust/.test(t)) return 'fogo';
    if (/emiss|fumaca|gas|particul|poeira|atmosfer|odor/.test(t)) return 'emissao';
    return 'folha';
}

function criarIcone(caminho, tamanho = 28) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', tamanho);
    svg.setAttribute('height', tamanho);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = caminho;
    return svg;
}

function classeRisco(significancia) {
    const v = textoValor(significancia).toLocaleLowerCase('pt-BR');
    if (v.includes('muito alto') || v.includes('insustent') || v.includes('extremo')) return 'vermelha';
    if (v.includes('alto risco') || v.includes('significativo')) return 'amarela';
    if (v.includes('insignificante')) return 'verde';
    return 'neutra';
}

function nivelAtencao(registro) {
    const r = classeRisco(valorCampo(registro, 'significanciaInicial'));
    const f = classeRisco(valorCampo(registro, 'significanciaFinal'));
    return r !== 'verde' || f !== 'verde';
}

function primeiraFrase(texto, limite = 170) {
    const t = String(texto).replace(/\s+/g, ' ').trim();
    if (!t || t === 'Não informado') return 'Não informado';
    const m = t.match(/^.*?[.;](?=\s|$)/);
    let frase = m ? m[0].replace(/[;]$/, '.') : t;
    if (frase.length > limite) frase = frase.slice(0, limite).replace(/\s+\S*$/, '') + '…';
    return frase;
}

function criarBlocoRisco(titulo, ranking, significancia, classe) {
    const bloco = document.createElement('div');
    bloco.className = 'rapido-risco rapido-' + classe;
    const t = document.createElement('span'); t.className = 'rapido-rotulo'; t.textContent = titulo;
    const n = document.createElement('strong'); n.className = 'rapido-numero'; n.textContent = formatarNumero(textoValor(ranking));
    const s = document.createElement('span'); s.className = 'rapido-nivel'; s.textContent = formatarNumero(textoValor(significancia));
    bloco.append(t, n, s);
    return bloco;
}

function criarQuadro(titulo, texto, tipo, icone) {
    const q = document.createElement('div');
    q.className = 'rapido-quadro rapido-' + tipo;
    const h = document.createElement('h3');
    h.append(criarIcone(icone, 22), document.createTextNode(titulo));
    const p = document.createElement('p'); p.textContent = primeiraFrase(texto);
    q.append(h, p);
    return q;
}

function criarConsultaRapida(registro) {
    const rapido = document.createElement('div');
    rapido.className = 'consulta-rapida';

    const topo = document.createElement('div');
    topo.className = 'rapido-topo';
    const ic = document.createElement('span'); ic.className = 'rapido-icone';
    ic.appendChild(criarIcone(ICONES[escolherIcone(registro)], 30));
    const frase = document.createElement('p'); frase.className = 'rapido-impacto';
    frase.textContent = formatarNumero(textoValor(valorCampo(registro, 'aspecto'))) + ' → ' + formatarNumero(textoValor(valorCampo(registro, 'impacto')));
    topo.append(ic, frase);

    const riscos = document.createElement('div');
    riscos.className = 'rapido-riscos';
    const seta = document.createElement('span'); seta.className = 'rapido-seta'; seta.setAttribute('aria-hidden', 'true'); seta.textContent = '→';
    riscos.append(
        criarBlocoRisco('Sem controles', valorCampo(registro, 'rankingInicial'), valorCampo(registro, 'significanciaInicial'), classeRisco(valorCampo(registro, 'significanciaInicial'))),
        seta,
        criarBlocoRisco('Com os controles', valorCampo(registro, 'rankingFinal'), valorCampo(registro, 'significanciaFinal'), classeRisco(valorCampo(registro, 'significanciaFinal')))
    );

    const quadros = document.createElement('div');
    quadros.className = 'rapido-quadros';
    quadros.append(
        criarQuadro('Prevenir', valorCampo(registro, 'prevencao'), 'prevenir', '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>'),
        criarQuadro('Monitorar', valorCampo(registro, 'monitoramento'), 'monitorar', '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
        criarQuadro('Se acontecer', valorCampo(registro, 'mitigacao'), 'acontecer', '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.01"/>')
    );

    rapido.append(topo, riscos, quadros);

    const meta = textoValor(valorCampo(registro, 'objetivosMetasProgramas'));
    if (meta !== 'Não informado') {
        const m = document.createElement('p');
        m.className = 'rapido-meta';
        const forte = document.createElement('strong'); forte.textContent = 'Meta: ';
        m.append(forte, document.createTextNode(primeiraFrase(meta, 140)));
        rapido.appendChild(m);
    }
    return rapido;
}

function atualizarResumo(atencao, controle) {
    const el = document.querySelector('#resumo-rapido');
    if (!el) return;
    el.replaceChildren();
    const a = document.createElement('span'); a.className = 'resumo-chip resumo-atencao';
    const sa = document.createElement('strong'); sa.textContent = atencao; a.append(sa, document.createTextNode(' exigem atenção'));
    const c = document.createElement('span'); c.className = 'resumo-chip resumo-controle';
    const sc = document.createElement('strong'); sc.textContent = controle; c.append(sc, document.createTextNode(' sob controle'));
    el.append(a, c);
}

function aplicarModo() {
    const detalhado = document.body.classList.contains('modo-detalhado');
    document.querySelectorAll('.atividade-card .detalhes-completos').forEach(d => { d.open = detalhado; });
    document.querySelectorAll('[data-modo]').forEach(b => {
        b.setAttribute('aria-pressed', String((b.dataset.modo === 'detalhado') === detalhado));
    });
}

function definirModo(modo) {
    document.body.classList.toggle('modo-detalhado', modo === 'detalhado');
    try { localStorage.setItem('laiaModo', modo); } catch (e) {}
    aplicarModo();
}

function criarCard(registro) {
    const card = document.createElement('article');
    card.className = 'atividade-card';
    card.id = `atividade-${atividades.indexOf(registro)}`;
    card.dataset.atividade = textoValor(valorCampo(registro, 'atividade'));

    const titulo = document.createElement('h2');
    titulo.textContent = formatarNumero(textoValor(valorCampo(registro, 'atividade')));
    card.appendChild(titulo);

    const badge = document.createElement('span');
    badge.className = 'badge-significancia';
    badge.textContent = `Inicial: ${formatarNumero(textoValor(valorCampo(registro, 'significanciaInicial')))}`;
    card.appendChild(badge);

    card.appendChild(criarConsultaRapida(registro));
    const detalhes = document.createElement('details');
    detalhes.className = 'detalhes-completos';
    const resumo = document.createElement('summary');
    resumo.textContent = 'Ver detalhes completos';
    detalhes.appendChild(resumo);
    const corpo = document.createElement('div');
    corpo.className = 'detalhes-corpo';
    detalhes.appendChild(corpo);
    card.appendChild(detalhes);

    corpo.appendChild(criarGrupo('Identificação', [
        ['Perspectiva de Ciclo de Vida', 'perspectivaCicloVida'],
        ['Área', 'area'],
        ['Unidade Fabril', 'unidadeFabril'],
        ['Atividade', 'atividade'],
        ['Aspecto', 'aspecto'],
        ['Impacto', 'impacto']
    ], registro));
    corpo.appendChild(criarGrupo('Risco Inicial', [
        ['Frequência', 'frequencia'],
        ['Severidade', 'severidade'],
        ['Probabilidade', 'probabilidade'],
        ['Ranking Inicial', 'rankingInicial', 'ranking-destaque'],
        ['Significância Inicial', 'significanciaInicial']
    ], registro));
    corpo.appendChild(criarGrupo('Controles', [
        ['Prevenção', 'prevencao'],
        ['Monitoramento', 'monitoramento'],
        ['Mitigação', 'mitigacao']
    ], registro));
    const grupoResidual = criarGrupo('Risco Residual', [
        ['Frequência Residual', 'frequenciaResidual'],
        ['Severidade Residual', 'severidadeResidual'],
        ['Probabilidade Residual', 'probabilidadeResidual'],
    ], registro);
    grupoResidual.querySelector('.detalhes-lista').appendChild(criarCampoRankingFinal(registro));
    grupoResidual.querySelector('.detalhes-lista').appendChild(criarCampo('Significância Final', valorCampo(registro, 'significanciaFinal')));
    corpo.appendChild(grupoResidual);
    corpo.appendChild(criarGrupo('Objetivos, Metas e Programas', [
        ['Objetivos, Metas e Programas', 'objetivosMetasProgramas']
    ], registro));

    aplicarCorSignificancia(card, valorCampo(registro, 'significanciaInicial'));
    return card;
}

function aplicarCorSignificancia(card, significancia) {
    const cls = classeRisco(significancia);
    if (cls === 'neutra') return;
    card.classList.add('significancia-' + cls);
    card.querySelector('.badge-significancia').classList.add('badge-' + cls);
}

function renderizarAtividades() {
    const filtros = [...registrosFiltrados].reduce((resultado, select) => {
        resultado[select.id] = select.value.toLocaleLowerCase('pt-BR');
        return resultado;
    }, {});

    const resultado = atividades.filter(registro =>
        Object.entries(camposFiltro).every(([id, nomes]) => {
            const filtro = filtros[id];
            if (!filtro) return true;
            if (id === 'filtro-significancia') {
                return [
                    textoValor(valorCampo(registro, 'significanciaInicial')),
                    textoValor(valorCampo(registro, 'significanciaFinal'))
                ].some(valor => valor.toLocaleLowerCase('pt-BR') === filtro);
            }
            return valorParaFiltro(registro, nomes).toLocaleLowerCase('pt-BR') === filtro;
        })
    );

    const direcao = ordenacaoAtividades.value === 'za' ? -1 : 1;
    resultado.sort((a, b) =>
        textoValor(valorCampo(a, 'atividade')).localeCompare(
            textoValor(valorCampo(b, 'atividade')), 'pt-BR', { sensitivity: 'base' }
        ) * direcao
    );

    const apenasAtencao = document.querySelector('#so-atencao')?.checked;
    const lista = apenasAtencao ? resultado.filter(nivelAtencao) : resultado;
    // atividades que exigem atenção aparecem primeiro; dentro de cada grupo mantém a ordem escolhida
    const ordenada = [...lista].sort((x, y) => Number(nivelAtencao(y)) - Number(nivelAtencao(x)));

    atividadesContainer.innerHTML = '';
    ordenada.forEach(registro => atividadesContainer.appendChild(criarCard(registro)));
    const atencao = resultado.filter(nivelAtencao).length;
    statusArea.textContent = `${ordenada.length} atividade(s) encontrada(s).`;
    atualizarResumo(atencao, resultado.length - atencao);
    aplicarModo();

    const atividadeAlvo = new URLSearchParams(window.location.search).get('atividade');
    const hash = window.location.hash;
    const cardAlvo = atividadeAlvo
        ? [...document.querySelectorAll('.atividade-card')].find(card => card.dataset.atividade === atividadeAlvo)
        : hash ? document.querySelector(hash) : null;
    if (cardAlvo) {
        cardAlvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

async function carregarDetalhes() {
    const nomeRecebido = new URLSearchParams(window.location.search).get('nome')?.trim();

    if (!nomeRecebido) {
        nomeArea.textContent = 'Área não informada';
        statusArea.textContent = 'Use um link de área válido para consultar os detalhes.';
        return;
    }

    nomeArea.textContent = nomeRecebido;

    try {
        const dados = await ExcelService.carregarDados();
        atividades = dados.filter(registro =>
            textoValor(valorCampo(registro, 'area')).trim() === nomeRecebido
        );

        criarOpcoesFiltros();
        renderizarAtividades();
    } catch (erro) {
        console.error(erro);
        statusArea.textContent = 'Não foi possível carregar o arquivo LAIA.xlsx. Verifique se ele está na pasta dados.';
    }
}

registrosFiltrados.forEach(select => select.addEventListener('change', renderizarAtividades));
ordenacaoAtividades.addEventListener('change', renderizarAtividades);
document.querySelector('#so-atencao')?.addEventListener('change', renderizarAtividades);
document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => definirModo(b.dataset.modo)));
try { if (localStorage.getItem('laiaModo') === 'detalhado') document.body.classList.add('modo-detalhado'); } catch (e) {}
carregarDetalhes();
