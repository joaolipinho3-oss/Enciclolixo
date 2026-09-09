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

// Script para o botão de Curtir (posts.html)
const buttons = document.querySelectorAll(".btn-like");

buttons.forEach((btn) => {
  btn.addEventListener("click", toggleLike);
});

function toggleLike() {
  this.classList.toggle("Curtido");
  if (this.classList.contains("Curtido")) {
    this.style.backgroundColor = "green";
    this.textContent = "✅Curtido";
  } else {
    this.style.backgroundColor = "#3e438b";
    this.textContent = "❤️Curtir";
  }
}

// Script para o botão de login (posts.html, index.html)
const loginButton = document.getElementById("loginButton");
const loginModal = document.getElementById("loginModal");

if (loginButton && loginModal) {
  loginButton.addEventListener("click", () => {
    loginModal.showModal();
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
  /* Detalhes da função principal:
  
    A função deve iniciar com um escutador de eventos para o submit do formulário que será aberto
    pelo botão createPostButton mapeado pela constante
    O submit irá continuar para uma arrowFunction async (params) => {}
    onde irá receber os elementos internos do formulário como
    indicado no exemplo abaixo:

      | 
      const title = createPostForm.elements.createPostTitle.value;
      [...]; 
      |
    
    Logo mais, dentro da função conterá as ações para criar os elementos como mostra o exemplo abaixo:

      |
      const titulo = createElement("h3");
      titulo.textContent = title
      |
    
     Por fim, ao criar os elementos eles serão empurrados para suas respectivas classes pais:
      |
      post.appendChild(titulo);
      | 
  */
// Criar post (posts.html)
const createButtons = document.querySelectorAll(".createPostButton, .create-post");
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
  createPostForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const author = createPostForm.elements.author.value.trim();
    const title = createPostForm.elements.title.value.trim();
    const content = createPostForm.elements.content.value.trim();

    if (!author || !title || !content) {
      return;
    }

    const article = document.createElement("article");
    article.className = "post";

    const postHeader = document.createElement("div");
    postHeader.className = "post-header";

    const authorName = document.createElement("h3");
    authorName.className = "post-author";
    authorName.textContent = author;

    const postDate = document.createElement("span");
    postDate.className = "post-date";
    postDate.textContent = "agora";

    const postTitle = document.createElement("h3");
    postTitle.className = "post-title";
    postTitle.textContent = title;

    const postText = document.createElement("p");
    postText.className = "post-content";
    postText.textContent = content;

    const postActions = document.createElement("div");
    postActions.className = "post-actions";

    const likeButton = document.createElement("button");
    likeButton.className = "btn-like";
    likeButton.type = "button";
    likeButton.textContent = "❤️Curtir";

    const commentButton = document.createElement("button");
    commentButton.className = "btn-comment";
    commentButton.type = "button";
    commentButton.dataset.postId = Date.now();
    commentButton.textContent = "💬Comentar";

    const commentsButton = document.createElement("button");
    commentsButton.className = "btn-openComments";
    commentsButton.type = "button";
    commentsButton.dataset.postId = Date.now() + 1;
    commentsButton.textContent = "👁️Comentários";

    postHeader.append(authorName, postDate);
    postActions.append(likeButton, commentButton, commentsButton);
    article.append(postHeader, postTitle, postText, postActions);

    const postsTarget = document.querySelector(".postsProfile") || document.querySelector(".posts-container");
    if (postsTarget) {
      postsTarget.appendChild(article);
    }

    createPostForm.reset();
    createPostModal.close();
    createPostModal.classList.remove("Modalactive");
  });
}

// Abrir e fechar modais de comentários (posts.html)
const commentButtons = document.querySelectorAll(".btn-openComments");
const modalComments = document.querySelectorAll(".comment-section");
const writeCommentButtons = document.querySelectorAll(".btn-comment");

function openCommentModal(postId, focusInput = false) {
  const modal = document.getElementById(`comment-section-${postId}`);

  if (!modal){
    return
  } ;

  modal.showModal();
  modal.classList.add("Modalactive");

  if (focusInput) {
    modal.querySelector('input[name="comment"]').focus();
  }
}

commentButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    modalComments.forEach((modal) => {
      modal.close();
      modal.classList.remove("Modalactive");
    });
    openCommentModal(button.dataset.postId || index + 1);
    console.log("Botão comentário funcionando!")  
  });
});

writeCommentButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modalComments.forEach((modal) => {
      modal.close();
      modal.classList.remove("Modalactive");
    });
    openCommentModal(button.dataset.postId, true);
  });
});

modalComments.forEach((modal) => {
  const closeButton = modal.querySelector(".closeComments");
  const commentForm = modal.querySelector(".comment-form");
  const commentsList = modal.querySelector(".comments-list");

  closeButton.addEventListener("click", () => {
    modal.close();
    modal.classList.remove("Modalactive");
  });

  commentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const input = commentForm.elements.comment;
    const commentText = input.value.trim();

    if (!commentText){
      return
    };

    const commentItem = document.createElement("li");
    const comment = document.createElement("div");
    const author = document.createElement("h4");
    const text = document.createElement("p");

    comment.className = "comment";
    author.textContent = "Você";
    text.textContent = commentText;
    comment.append(author, text);
    commentItem.append(comment);
    commentsList.append(commentItem);

    commentForm.reset();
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
const bioInput = document.getElementById("editStatusButton");

editStatusButton.addEventListener("click", () => {
  bioText.contentEditable = "true";
  bioText.focus();
  document.execCommand("selectAll", false);
});

bioText.addEventListener("blur", () => {
  const novaBio = bioText.textContent.trim();
  if (novaBio === "") {
    bioText.textContent = "Descreva você em uma frase";
  } else {
    bioText.textContent = novaBio;
  }
  bioText.contentEditable = "false";
});

/* Api Fetch (ESTUDAR)
fetch("/api/posts", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    titulo: "Meu meme",
    descricao: "Muito engraçado",
  }),
});*/
