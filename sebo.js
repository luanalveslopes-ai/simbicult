(() => {
  'use strict';

  const livros = window.SIMBICULT_SEBO;
  if (!Array.isArray(livros) || !livros.length) return;

  const generos = {
    romance: 'Romances',
    contos: 'Contos e prosa breve',
    poesia: 'Poesia',
    fantasia: 'Fantasia e ficção científica',
    suspense: 'Mistério, suspense e terror',
    juvenil: 'Infantojuvenil',
    teatro: 'Teatro e roteiros',
    quadrinhos: 'Quadrinhos',
    historia: 'História, biografias e reportagem',
    ensaio: 'Ensaios e filosofia',
  };
  const telaCompacta = window.matchMedia('(max-width: 600px)');
  let porPagina = telaCompacta.matches ? 3 : 6;
  const whatsapp = 'https://wa.me/5584987198732';
  const catalogo = document.getElementById('sebo-catalogo');
  const busca = document.getElementById('sebo-busca');
  const genero = document.getElementById('sebo-genero');
  const status = document.getElementById('sebo-status');
  const lista = document.getElementById('sebo-lista');
  const paginacao = document.getElementById('sebo-paginacao');
  const anterior = document.getElementById('sebo-anterior');
  const proxima = document.getElementById('sebo-proxima');

  const normalizar = texto => texto.toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const indice = livros.map(livro => ({ livro, busca: normalizar(`${livro[0]} ${livro[1]}`) }));
  let resultados = indice;
  let pagina = 0;

  for (const [chave, rotulo] of Object.entries(generos)) {
    genero.add(new Option(rotulo, chave));
  }

  function texto(tag, conteudo, classe = '') {
    const elemento = document.createElement(tag);
    elemento.className = classe;
    elemento.textContent = conteudo;
    return elemento;
  }

  function criarExemplar(titulo, autor, [editora, ano]) {
    const linha = document.createElement('div');
    linha.className = 'sebo-exemplar';
    if (telaCompacta.matches) {
      const ficha = document.createElement('dl');
      ficha.className = 'sebo-ficha';
      for (const [rotulo, valor] of [['Editora', editora], ['Ano', ano]]) {
        if (!valor) continue;
        const campo = document.createElement('div');
        campo.append(texto('dt', rotulo), texto('dd', valor));
        ficha.append(campo);
      }
      if (ficha.childElementCount) linha.append(ficha);
    } else {
      const edicao = [editora, ano].filter(Boolean).join(' · ');
      if (edicao) linha.append(texto('p', edicao, 'sebo-edicao'));
    }

    const referencia = [autor, editora, ano].filter(Boolean).join(', ');
    const identificacao = referencia ? ` (${referencia})` : '';
    const mensagem = `Olá! Tenho interesse em adquirir o livro “${titulo}”${identificacao} do Sebo Simbiose. Ele está disponível?`;
    const adquirir = texto('a', 'Adquirir', 'text-link');
    adquirir.href = `${whatsapp}?text=${encodeURIComponent(mensagem)}`;
    adquirir.target = '_blank';
    adquirir.rel = 'noopener noreferrer';
    adquirir.setAttribute('aria-label', `Adquirir ${titulo}${identificacao} pelo WhatsApp`);
    linha.append(adquirir);
    return linha;
  }

  function criarLivro([titulo, autor, categoria, sinopse, exemplares]) {
    const item = document.createElement('li');
    item.className = 'sebo-livro';

    const descricao = document.createElement('details');
    descricao.name = 'sebo-sinopses';
    descricao.className = 'sebo-descricao';
    const resumo = document.createElement('summary');
    const identificacao = texto('span', '', 'sebo-identificacao');
    identificacao.append(texto('span', titulo, 'sebo-obra'));
    const categoriaVisivel = genero.value ? '' : generos[categoria];
    const metadados = [autor, categoriaVisivel].filter(Boolean).join(' · ');
    if (metadados) identificacao.append(texto('span', metadados, 'sebo-metadados'));
    resumo.append(identificacao, texto('span', telaCompacta.matches ? 'Detalhes' : 'Sinopse', 'sebo-sinopse-rotulo'));
    descricao.append(resumo, texto('p', sinopse, 'sebo-sinopse'));
    item.append(descricao);

    const edicoes = document.createElement('div');
    edicoes.className = 'sebo-edicoes';
    edicoes.append(...exemplares.map(exemplar => criarExemplar(titulo, autor, exemplar)));
    if (telaCompacta.matches) descricao.append(edicoes);
    else item.append(edicoes);
    return item;
  }

  function renderizar() {
    const total = resultados.length;
    const inicio = pagina * porPagina;
    const itens = resultados.slice(inicio, inicio + porPagina);
    lista.replaceChildren(...itens.map(({ livro }) => criarLivro(livro)));
    status.textContent = total === 1 ? '1 obra encontrada' : total ?
      `${inicio + 1} a ${inicio + itens.length} de ${total} obras` :
      'Nenhuma obra encontrada. Tente outro termo ou gênero.';
    paginacao.hidden = total <= porPagina;
    anterior.disabled = pagina === 0;
    proxima.disabled = inicio + itens.length >= total;
  }

  function filtrar() {
    const termos = normalizar(busca.value).split(' ').filter(Boolean);
    resultados = indice.filter(({ livro, busca: textoBusca }) =>
      (!genero.value || livro[2] === genero.value) && termos.every(termo => textoBusca.includes(termo)));
    pagina = 0;
    renderizar();
  }

  function mudarPagina(direcao) {
    pagina += direcao;
    renderizar();
    status.focus();
  }

  busca.addEventListener('input', filtrar);
  genero.addEventListener('change', filtrar);
  anterior.addEventListener('click', () => mudarPagina(-1));
  proxima.addEventListener('click', () => mudarPagina(1));
  telaCompacta.addEventListener('change', evento => {
    const primeiraObra = pagina * porPagina;
    porPagina = evento.matches ? 3 : 6;
    pagina = Math.floor(primeiraObra / porPagina);
    renderizar();
  });
  renderizar();
  catalogo.hidden = false;
  document.getElementById('sebo-contato').hidden = true;
})();
