// Preencha com os dados oficiais do clube quando estiverem definidos.
const simbicultSettings = {
  contactEmail: '',
  newsletterUrl: '',
  groupInviteUrl: '',
  subscriptionUrl: '',
  catarseUrl: '',
  pix: { recipient: '', code: '', qrPath: '' },
  book: {
    id: 'previa',
    isDemo: true,
    title: 'Nossa próxima leitura',
    author: '',
    coverUrl: '',
    description: '',
    totalPages: null,
    start: '',
    end: '',
    meeting: { date: '', time: '', place: '' }
  }
};

// Para ativar, configure o formulário POST do provedor do clube e confirme
// que o fluxo inclui confirmação por e-mail e opção de descadastro.
simbicultSettings.newsletterForm = { action: '', nameField: 'name', emailField: 'email' };
simbicultSettings.book.clubPage = null; // Página de referência informada pelo clube.

if (typeof module === 'object') module.exports = simbicultSettings;
else window.SIMBICULT = simbicultSettings;

