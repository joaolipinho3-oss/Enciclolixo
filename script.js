const STORAGE_KEY = 'codexProfile';
const LIKES_KEY = 'codexPostLikes';
const COMMENTS_KEY = 'codexPostComments';

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch (error) {
    return null;
  }
}

function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

function clearProfile() {
  localStorage.removeItem(STORAGE_KEY);
}

function updateProfileUI(profile) {
  const nameEl = document.querySelector('#profileName');
  const emailEl = document.querySelector('#profileEmail');
  const accountEl = document.querySelector('#profileAccount');
  const logoutBtn = document.querySelector('#logoutButton');

  if (nameEl) {
    nameEl.textContent = profile ? profile.nome : 'Convidado';
  }

  if (emailEl) {
    emailEl.textContent = profile ? profile.email : 'Faça login para ver seu perfil.';
  }

  if (accountEl) {
    accountEl.textContent = profile ? `Conta ativa desde ${new Date(profile.createdAt).toLocaleDateString('pt-BR')}` : '';
  }

  if (logoutBtn) {
    logoutBtn.style.display = profile ? 'inline-block' : 'none';
  }
}

function fillFormFields(profile) {
  if (!profile) return;

  const nameField = document.querySelector('input[name="nome"]');
  const emailField = document.querySelector('input[name="email"]');
  const passwordField = document.querySelector('input[name="senha"]');
  const messageField = document.querySelector('textarea[name="mensagem"]');

  if (nameField) nameField.value = profile.nome || '';
  if (emailField) emailField.value = profile.email || '';
  if (passwordField) passwordField.value = profile.senha || '';
  if (messageField) messageField.value = profile.mensagem || '';
}

function createMailToLink(profile) {
  if (!profile) return null;

  const subject = encodeURIComponent('Dados do perfil - Enciclolixo');
  const body = encodeURIComponent(
    `Olá,

Meu nome é ${profile.nome}.
Meu email é ${profile.email}.
Minha mensagem: ${profile.mensagem || 'Sem mensagem'}.

Obrigado!`
  );

  return `mailto:joaolipinho3@gmail.com?subject=${subject}&body=${body}`;
}

function handleSendProfileEmail() {
  const profile = getProfile();
  if (!profile) {
    alert('Cadastre-se primeiro para enviar seus dados.');
    return;
  }

  const mailtoLink = createMailToLink(profile);
  if (mailtoLink) {
    window.location.href = mailtoLink;
  }
}

function setupFormPage() {
  const form = document.querySelector('.form');
  const profile = getProfile();
  fillFormFields(profile);

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();

      const nome = form.querySelector('input[name="nome"]').value.trim();
      const email = form.querySelector('input[name="email"]').value.trim();
      const senha = form.querySelector('input[name="senha"]').value.trim();
      const mensagem = form.querySelector('textarea[name="mensagem"]').value.trim();

      if (!nome || !email) {
        alert('Por favor, preencha pelo menos o nome e o email.');
        return;
      }

      saveProfile({
        nome,
        email,
        senha,
        mensagem,
        createdAt: new Date().toISOString()
      });

      updateProfileUI(getProfile());
      alert('Cadastro salvo com sucesso! Seus dados foram armazenados localmente.');
    });
  }

  const sendProfileEmailForm = document.querySelector('#sendProfileEmailForm');
  if (sendProfileEmailForm) {
    sendProfileEmailForm.addEventListener('click', handleSendProfileEmail);
  }

  const logoutBtn = document.querySelector('#logoutButton');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearProfile();
      updateProfileUI(null);
      alert('Você saiu com sucesso.');
      window.location.reload();
    });
  }
}

function setupGlobalProfileButtons() {
  const profile = getProfile();
  updateProfileUI(profile);

  const sendProfileEmailButtons = document.querySelectorAll('#sendProfileEmail');
  sendProfileEmailButtons.forEach(button => {
    button.addEventListener('click', handleSendProfileEmail);
  });

  const logoutBtn = document.querySelector('#logoutButton');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearProfile();
      updateProfileUI(null);
      alert('Você saiu com sucesso.');
      window.location.reload();
    });
  }
}

function setupIndexPage() {
  const createPostButton = document.querySelector('.create-post');
  if (createPostButton) {
    createPostButton.addEventListener('click', () => {
      window.location.href = 'forms.html';
    });
  }

  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const media = card.querySelector('img, video');
      if (!media) return;
      const src = media.src || media.getAttribute('src');
      if (src) {
        window.open(src, '_blank');
      }
    });
  });
}

function loadLikes() {
  try {
    return JSON.parse(localStorage.getItem(LIKES_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLikes(likes) {
  localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
}

function loadComments() {
  try {
    return JSON.parse(localStorage.getItem(COMMENTS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveComments(comments) {
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

function createCommentElement(message) {
  const wrapper = document.createElement('div');
  wrapper.className = 'post-comment';
  wrapper.style.marginTop = '10px';
  wrapper.style.padding = '10px';
  wrapper.style.borderRadius = '10px';
  wrapper.style.background = '#272f4d';
  wrapper.innerHTML = `<p style="margin: 0; color: #dbeafe;">💬 ${message}</p>`;
  return wrapper;
}

function setupPostsPage() {
  const likes = loadLikes();
  const comments = loadComments();
  const postArticles = document.querySelectorAll('.post');

  postArticles.forEach((post, index) => {
    const likeButton = post.querySelector('.btn-like');
    const commentButton = post.querySelector('.btn-comment');
    const postId = `post-${index}`;

    if (likeButton) {
      const isLiked = likes[postId];
      likeButton.textContent = isLiked ? '✅ Curtido' : '❤️Curtir';
      likeButton.addEventListener('click', () => {
        likes[postId] = !likes[postId];
        saveLikes(likes);
        likeButton.textContent = likes[postId] ? '✅ Curtido' : '❤️Curtir';
      });
    }

    if (commentButton) {
      commentButton.addEventListener('click', () => {
        const comment = prompt('Escreva seu comentário:');
        if (!comment || !comment.trim()) {
          return;
        }
        const savedComments = loadComments();
        savedComments[postId] = savedComments[postId] || [];
        savedComments[postId].push(comment.trim());
        saveComments(savedComments);
        post.appendChild(createCommentElement(comment.trim()));
      });
    }

    if (comments[postId]) {
      comments[postId].forEach(commentText => {
        post.appendChild(createCommentElement(commentText));
      });
    }
  });
}

function init() {
  document.addEventListener('DOMContentLoaded', () => {
    setupGlobalProfileButtons();
    setupFormPage();
    setupIndexPage();
    setupPostsPage();
  });
}

init();
