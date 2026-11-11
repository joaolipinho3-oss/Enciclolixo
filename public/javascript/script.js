import { showNotification } from "./interface.js";

// Script para o botão de menu (all pages)
const menuButton = document.getElementById("menuButton");
const sideNav = document.querySelector(".side-nav");

if (menuButton && sideNav) {
  menuButton.addEventListener("click", () => {
    sideNav.classList.toggle("active");
    console.log("Botão de menu clicado");
    document.addEventListener("click", (event) => {
      if (!sideNav.contains(event.target) && event.target !== menuButton) {
        sideNav.classList.remove("active");
      }
    });
  });
}

const postsApiUrl = "http://localhost:3000";

// Script para o botão de Curtir (posts.html)
document.addEventListener("click", async (event) => {
  const likeButton = event.target.closest(".btn-like");

  if (!likeButton) {
    return;
  }

  const postId =
    likeButton.closest(".post")?.dataset.postId || likeButton.dataset.postId;
  if (!postId || !loggedUser) {
    return;
  }

  const liked = likeButton.classList.contains("Curtido");
  likeButton.disabled = true;

  try {
    const response = await fetch(
      `${postsApiUrl}/posts/${encodeURIComponent(postId)}/like`,
      {
        method: liked ? "DELETE" : "PUT",
        credentials: "include",
      },
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.e || "Não foi possível atualizar a curtida.");
    }

    likeButton.classList.toggle("Curtido", !liked);
    likeButton.style.backgroundColor = !liked ? "green" : "#3e438b";
    likeButton.textContent = !liked ? "✅Curtido" : "❤️Curtir";
  } catch (error) {
    console.error("Erro ao atualizar curtida:", error);
  } finally {
    likeButton.disabled = false;
  }
});

// Script para o botão de login (posts.html, index.html)
const loginButton = document.getElementById("loginButton");
const loginModal = document.getElementById("loginModal");
const loginForm = document.querySelector(".loginForm");
const emailInput = document.getElementById("emailInput");
const senhaInput = document.getElementById("senhaInput");
const logoutButton = document.getElementById("logoutButton");
const profileName = document.getElementById("profileName");
const demoCredentials = {
  email: "teste@enciclolixo.com",
  senha: "Senha123!",
};
const profileEmail = document.getElementById("profileEmail");
const profilePhoto = document.querySelector(".profilePhoto");
const profileUserName = document.querySelector(".userName");
const profileBio = document.querySelector(".bio");
const createPostAuthor = document.getElementById("createPostAuthor");
const isPostsPage = Boolean(document.querySelector(".auth-required-message"));
const postsList = document.getElementById("postsList");
const isProfilePage = Boolean(document.querySelector(".postsProfile"));

function updateAuthUI(user) {
  document.body.classList.toggle("is-authenticated", Boolean(user));
  if (isPostsPage) {
    document.body.classList.toggle("auth-required", !user);
  }
  if (profileName) {
    profileName.textContent = user?.username || "Convidado";
  }
  if (profileEmail) {
    profileEmail.textContent = user?.email || "Faça login para ver seu perfil.";
  }
  if (profilePhoto && user?.profile_photo) {
    profilePhoto.src = user.profile_photo;
  }
  if (profileUserName && user?.username) {
    profileUserName.textContent = user.username;
  }
  if (profileBio && user?.bio) {
    profileBio.textContent = user.bio;
  }
  if (createPostAuthor) {
    createPostAuthor.value = user?.username || "";
  }
  if (loginButton) {
    loginButton.style.display = user ? "none" : "";
  }
  if (logoutButton) {
    logoutButton.style.display = user ? "" : "none";
  }
}

let loggedUser = null;
updateAuthUI(null);

function createPostElement(post) {
  const postId = String(post.id);
  const article = document.createElement("article");
  article.className = "post";
  article.dataset.postId = postId;

  const postHeader = document.createElement("div");
  postHeader.className = "post-header";

  const authorName = document.createElement("h3");
  authorName.className = "post-author";
  authorName.textContent =
    post.author_name ||
    (String(post.author) === String(loggedUser?.id)
      ? loggedUser.username
      : "Usuário");

  const postDate = document.createElement("span");
  postDate.className = "post-date";
  postDate.textContent = post.created_at
    ? new Date(post.created_at).toLocaleString("pt-BR")
    : "agora";

  const postTitle = document.createElement("h3");
  postTitle.className = "post-title";
  postTitle.textContent = post.title;

  const postText = document.createElement("p");
  postText.className = "post-content";
  postText.textContent = post.content;

  const postActions = document.createElement("div");
  postActions.className = "post-actions";

  const likeButton = document.createElement("button");
  likeButton.className = "btn-like";
  likeButton.type = "button";
  likeButton.dataset.postId = postId;
  likeButton.textContent = "❤️Curtir";

  const commentButton = document.createElement("button");
  commentButton.className = "btn-comment";
  commentButton.type = "button";
  commentButton.dataset.postId = postId;
  commentButton.textContent = "💬Comentar";

  const commentsButton = document.createElement("button");
  commentsButton.className = "btn-openComments";
  commentsButton.type = "button";
  commentsButton.dataset.postId = postId;
  commentsButton.textContent = "👁️Comentários";

  const commentModal = document.createElement("dialog");
  commentModal.className = "comment-section";
  commentModal.id = `comment-section-${postId}`;
  commentModal.innerHTML = `
    <h4>Comentários</h4>
    <button class="closeComments" type="button">X</button>
    <form class="comment-form">
      <input type="text" name="comment" placeholder="Escreva um comentário" maxlength="300" required />
      <button type="submit">Publicar</button>
    </form>
    <ul class="comments-list"></ul>
  `;

  postHeader.append(authorName, postDate);
  postActions.append(likeButton, commentButton, commentsButton);
  article.append(postHeader, postTitle, postText, postActions, commentModal);
  return article;
}

function renderPosts(posts) {
  if (!postsList) {
    return;
  }

  postsList.replaceChildren();

  if (posts.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-posts-message";
    emptyMessage.textContent =
      "Ainda não existem posts, seja o primeiro a postar";
    postsList.appendChild(emptyMessage);
    return;
  }

  posts.forEach((post) => postsList.appendChild(createPostElement(post)));
}

async function loadPosts() {
  if (!postsList || !loggedUser) {
    return;
  }

  try {
    const response = await fetch(`${postsApiUrl}/posts`, {
      credentials: "include",
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.e || "Não foi possível carregar os posts.");
    }

    if (!Array.isArray(data)) {
      throw new Error("A resposta da API de posts é inválida.");
    }

    const visiblePosts = isProfilePage
      ? data.filter((post) => String(post.author) === String(loggedUser.id))
      : data;
    renderPosts(visiblePosts);
  } catch (error) {
    console.error("Erro ao carregar posts:", error);
  }
}

function clearPosts() {
  postsList?.replaceChildren();
}

async function restoreAuthenticatedUser() {
  try {
    const response = await fetch("http://localhost:3000/auth/me", {
      credentials: "include",
    });

    if (!response.ok) {
      loggedUser = null;
      updateAuthUI(null);
      return;
    }

    loggedUser = await response.json();
    updateAuthUI(loggedUser);
    await loadPosts();
  } catch (error) {
    loggedUser = null;
    updateAuthUI(null);
    console.error("Não foi possível verificar a sessão:", error);
  }
}

restoreAuthenticatedUser();

if (loginButton && loginModal) {
  loginButton.addEventListener("click", () => {
    if (emailInput) {
      emailInput.value = demoCredentials.email;
    }
    if (senhaInput) {
      senhaInput.value = demoCredentials.senha;
    }

    if (!loginModal.open) {
      loginModal.showModal();
    }
    loginModal.classList.add("Modalactive");
    console.log("Botão de login clicado");
    document.addEventListener("click", (event) => {
      if (!loginModal.contains(event.target) && event.target !== loginButton) {
        loginModal.close();
        loginModal.classList.remove("Modalactive");
      }
    });
  });
}

const closeLoginForm = document.getElementById("closeLoginForm");
if (closeLoginForm && loginModal) {
  closeLoginForm.addEventListener("click", () => {
    loginModal.close();
    loginModal.classList.remove("Modalactive");
    console.log("Botão de fechar login clicado");
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userLogin = new FormData(loginForm);
    const submitButton = loginForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userLogin.get("email"),
          senha: userLogin.get("senha"),
        }),
      });

      const resposta = await response.json();

      if (!response.ok) {
        throw new Error(
          resposta.e || resposta.error || "Não foi possível realizar o login.",
        );
      }

      loggedUser = resposta;
      updateAuthUI(loggedUser);
      await loadPosts();

      loginForm.reset();
      loginModal.close();
      loginModal.classList.remove("Modalactive");

      showNotification("Login realizado com sucesso!", "success");
    } catch (error) {
      showNotification(error.message || "Erro de conexão com o servidor.", "error");
    } finally {
      submitButton.disabled = false;
    }
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    try {
      await fetch("http://localhost:3000/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Não foi possível encerrar a sessão no servidor:", error);
    }
    loggedUser = null;
    updateAuthUI(null);
    clearPosts();
  });
}

// Criar post (posts.html)
const createButtons = document.querySelectorAll(
  ".createPostButton, .create-post",
);
const createPostModal = document.getElementById("createPostModal");
const closeCreatePostModal = document.getElementById("closeCreatePostModal");
const createPostForm = document.getElementById("createPostForm");

if (createButtons.length && createPostModal) {
  createButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!createPostModal.open) {
        createPostModal.showModal();
      }
      createPostModal.classList.add("Modalactive");
    });
  });
}

if (closeCreatePostModal && createPostModal) {
  closeCreatePostModal.addEventListener("click", () => {
    createPostModal.close();
    createPostModal.classList.remove("Modalactive");
  });
}

if (createPostForm && createPostModal) {
  createPostForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = createPostForm.elements.title.value.trim();
    const content = createPostForm.elements.content.value.trim();

    if (!loggedUser || !title || !content) {
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/posts", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível criar o post.");
      }

      await loadPosts();

      createPostForm.reset();
      createPostModal.close();
      createPostModal.classList.remove("Modalactive");
    } catch (error) {
      console.error("Erro ao criar post:", error);
    }
  });
}

// Abrir e fechar modais de comentários (posts.html)
function openCommentModal(postId, focusInput = false) {
  const modal = document.getElementById(`comment-section-${postId}`);

  if (!modal) {
    return;
  }

  if (!modal.open) {
    modal.showModal();
  }

  modal.classList.add("Modalactive");
  loadComments(postId, modal);

  if (focusInput) {
    const input = modal.querySelector('input[name="comment"]');
    if (input) {
      input.focus();
    }
  }
}

async function loadComments(postId, modal) {
  const commentsList = modal.querySelector(".comments-list");
  if (!commentsList) {
    return;
  }

  try {
    const response = await fetch(
      `${postsApiUrl}/posts/${encodeURIComponent(postId)}/comments`,
      { credentials: "include" },
    );
    if (!response.ok) {
      throw new Error("Não foi possível carregar os comentários.");
    }

    const comments = await response.json();
    commentsList.replaceChildren();
    comments.forEach((item) =>
      appendComment(commentsList, item.username, item.content),
    );
  } catch (error) {
    console.error("Erro ao carregar comentários:", error);
  }
}

function appendComment(commentsList, username, content) {
  const commentItem = document.createElement("li");
  const comment = document.createElement("div");
  const author = document.createElement("h4");
  const text = document.createElement("p");

  comment.className = "comment";
  author.textContent = username;
  text.textContent = content;
  comment.append(author, text);
  commentItem.append(comment);
  commentsList.append(commentItem);
}

document.addEventListener("click", (event) => {
  const openCommentButton = event.target.closest(".btn-openComments");
  if (openCommentButton) {
    openCommentModal(openCommentButton.dataset.postId);
    return;
  }

  const writeCommentButton = event.target.closest(".btn-comment");
  if (writeCommentButton) {
    openCommentModal(writeCommentButton.dataset.postId, true);
    return;
  }

  const closeCommentButton = event.target.closest(".closeComments");
  if (closeCommentButton) {
    const modal = closeCommentButton.closest(".comment-section");
    if (modal) {
      modal.close();
      modal.classList.remove("Modalactive");
    }
  }
});

// Abrir e fechar modais de comentários usando command="open-modal" e command="close-modal"
document.addEventListener("submit", async (event) => {
  const commentForm = event.target.closest(".comment-form");
  if (!commentForm) {
    return;
  }

  event.preventDefault();

  const input = commentForm.elements.comment;
  const commentText = input.value.trim();

  if (!commentText) {
    return;
  }

  const commentsList = commentForm
    .closest(".comment-section")
    ?.querySelector(".comments-list");
  if (!commentsList) {
    return;
  }

  const postId = commentForm
    .closest(".comment-section")
    ?.id.replace("comment-section-", "");
  if (!postId || !loggedUser) {
    return;
  }

  const submitButton = commentForm.querySelector("button[type='submit']");
  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    const response = await fetch(
      `${postsApiUrl}/posts/${encodeURIComponent(postId)}/comments`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText }),
      },
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível salvar o comentário.");
    }

    appendComment(commentsList, data.username, data.content);
    commentForm.reset();
  } catch (error) {
    console.error("Erro ao salvar comentário:", error);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
const commentButtons = document.querySelectorAll(".btn-openComments");
const modalComments = document.querySelectorAll(".modal-comments");

commentButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    modalComments[index].classList.add("active-comments");
  });
});
// Script para os cards da Memeflix (index.html)
const cards = document.querySelectorAll(".card");

cards.forEach((card) => {
  card.addEventListener("click", () => {
    openCard(card);
  });
});

function openCard(card) {
  if (card.querySelector("video")) {
    window.open(
      card.querySelector("video").src,
      "_blank",
      "width=500,height=400",
    );
  } else if (card.querySelector("img")) {
    window.open(
      card.querySelector("img").src,
      "_blank",
      "width=500,height=400",
    );
  }
}
// Script para editar BIO do perfil (profile.html)
const editStatusButton = document.getElementById("editStatusButton");
const bioText = document.querySelector(".bio");

if (editStatusButton && bioText) {
  editStatusButton.addEventListener("click", () => {
    bioText.contentEditable = "true";
    bioText.focus();
    document.execCommand("selectAll", false);
  });

  bioText.addEventListener("keydown", async (event) => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();

    if (!loggedUser?.id) {
      console.error("Usuário não logado.");
      return;
    }

    const novaBio = bioText.textContent.trim();

    try {
      const requisicao = await fetch(
        `http://localhost:3000/usuarios/${loggedUser.id}/bio`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bio: novaBio,
          }),
        },
      );
      if (!requisicao.ok) {
        throw new Error("Não foi possível atualizar a bio: ", requisicao.error);
      }
      const resposta = await requisicao.json();

      loggedUser.bio = resposta.bio;
      bioText.textContent = resposta.bio;
      bioText.contentEditable = "false";
    } catch (error) {
      console.error("Erro ao atualizar a bio: ", error);
    }
  });

  bioText.addEventListener("blur", () => {
    bioText.contentEditable = "false";
  });
}

// Api fetch para buscar usuários (profile.html)
const formulario = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

formulario?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formularioNormalizado = new FormData(formulario);
  if (registerMessage) {
    registerMessage.textContent = "Enviando cadastro...";
  }

  try {
    const dados = await fetch("http://localhost:3000/usuarios", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario: formularioNormalizado.get("usuario"),
        email: formularioNormalizado.get("email"),
        bio: formularioNormalizado.get("bio"),
        senha: formularioNormalizado.get("senha"),
      }),
    });
    const resposta = await dados.json();
    if (!dados.ok) {
      throw new Error(
        resposta.error || "Não foi possível realizar o cadastro.",
      );
    }
    if (registerMessage) {
      registerMessage.textContent = `Usuário ${resposta.username} criado com sucesso!`;
    }
    console.log("Cadastro realizado: ", resposta);
  } catch (e) {
    if (registerMessage) {
      registerMessage.textContent =
        e instanceof Error
          ? e.message
          : "Não foi possível realizar o cadastro.";
    }
    console.error("Erro no cadastro de usuário:", e);
  }
});
