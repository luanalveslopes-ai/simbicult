(() => {
  'use strict';

  const livros = window.SIMBICULT_SEBO;
  if (!Array.isArray(livros) || !livros.length) return;

  const porPagina = 9;
  const whatsapp = 'https://wa.me/5584987198732';
  const catalogo = document.getElementById('sebo-catalogo');
  const busca = document.getElementById('sebo-busca');
  const status = document.getElementById('sebo-status');
  const lista = document.getElementById('sebo-lista');
  const mais = document.getElementById('sebo-mais');
  const normalizar = texto => texto.toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const indice = livros.map(livro => ({ livro, busca: normalizar(livro.join(' ')) }));
  let resultados = indice;
  let visiveis = 0;

  function criarLivro([titulo, autor, editora, ano]) {
    const item = document.createElement('li');
    item.className = 'sebo-livro';

    const nome = document.createElement('h3');
    nome.textContent = titulo;
    item.append(nome);

    if (autor) {
      const autoria = document.createElement('p');
      autoria.textContent = autor;
      item.append(autoria);
    }

    const edicao = [editora, ano].filter(Boolean).join(' · ');
    if (edicao) {
      const detalhes = document.createElement('p');
      detalhes.className = 'sebo-edicao';
      detalhes.textContent = edicao;
      item.append(detalhes);
    }

    const referencia = [autor, editora, ano].filter(Boolean).join(', ');
    const livro = referencia ? `${titulo} (${referencia})` : titulo;
    const mensagem = `Olá! Tenho interesse em adquirir o livro “${titulo}”${referencia ? ` (${referencia})` : ''} do Sebo Simbiose. Ele está disponível?`;
    const adquirir = document.createElement('a');
    adquirir.className = 'button';
    adquirir.href = `${whatsapp}?text=${encodeURIComponent(mensagem)}`;
    adquirir.target = '_blank';
    adquirir.rel = 'noopener noreferrer';
    adquirir.textContent = 'Adquirir';
    adquirir.setAttribute('aria-label', `Adquirir ${livro} pelo WhatsApp`);
    item.append(adquirir);
    return item;
  }

  function mostrarMais(focarPrimeiro = false) {
    const itens = resultados.slice(visiveis, visiveis + porPagina).map(({ livro }) => criarLivro(livro));
    lista.append(...itens);
    visiveis += itens.length;
    const total = resultados.length;
    status.textContent = total ? `${visiveis} de ${total} ${total === 1 ? 'livro' : 'livros'}` : 'Nenhum livro encontrado. Tente outro título ou autor.';
    mais.hidden = visiveis >= total;
    if (focarPrimeiro) itens[0]?.querySelector('a').focus();
  }

  busca.addEventListener('input', () => {
    const termos = normalizar(busca.value).split(' ').filter(Boolean);
    resultados = indice.filter(item => termos.every(termo => item.busca.includes(termo)));
    lista.replaceChildren();
    visiveis = 0;
    mostrarMais();
  });
  mais.addEventListener('click', () => mostrarMais(true));
  mostrarMais();
  catalogo.hidden = false;
  document.getElementById('sebo-contato').hidden = true;
})();
