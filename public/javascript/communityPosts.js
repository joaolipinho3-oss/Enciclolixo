/*
CÓPIA PARA REVISÃO — este arquivo contém somente código comentado e não é executado.
O código original continua em script.js. Não descomente nem importe este arquivo antes da revisão e integração.
Dependências compartilhadas e de autenticação permanecem em script.js/interface.js/cloudinaryUpload.js; a implementação do catálogo não está incluída.

// URL e helpers compartilhados usados pelos posts
const postsApiUrl = window.location.origin;

function getBrowserMediaUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function createProfilePhoto(photoUrl, alt, className) {
  const image = document.createElement("img");
  image.className = className;
  image.alt = alt;
  image.src =
    getBrowserMediaUrl(photoUrl) || "/public/images/default-profile.svg";
  image.addEventListener(
    "error",
    () => {
      image.src = "/public/images/default-profile.svg";
    },
    { once: true },
  );
  return image;
}

function isModeratorRole(role) {
  return role === "moderator" || role === "root";
}

// Curtidas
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
      if (handleApiSessionError(response)) {
        return;
      }
      throw new Error(data.e || "Não foi possível atualizar a curtida.");
    }

    const currentCount = Number(likeButton.dataset.likeCount) || 0;
    const nextCount = Math.max(0, currentCount + (liked ? -1 : 1));
    updateLikeButton(likeButton, nextCount, !liked);
  } catch (error) {
    console.error("Erro ao atualizar curtida:", error);
    showNotification(
      error instanceof Error
        ? error.message
        : "Não foi possível atualizar a curtida.",
      "error",
    );
  } finally {
    likeButton.disabled = false;
  }
});

// Estado e helpers de posts e categorias
const postsList = document.getElementById("postsList");
const showsPostAuthors = Boolean(postsList);
const catalogList = document.getElementById("catalogList");
const isProfilePage = Boolean(document.querySelector(".postsProfile"));
const moderationQueue = document.getElementById("moderationQueue");
const pendingMediaList = document.getElementById("pendingMediaList");
const communityPostButton = document.getElementById("openCommunityPost");
const catalogItemModal = document.getElementById("catalogItemModal");
const catalogItemDetail = document.getElementById("catalogItemDetail");
const profileLink = document.querySelector(".profileButton");
const postCategoryLabels = {
  trending: "🔥 Trending",
  cursed: "💀 Cursed",
  classic: "😂 Clássicos",
  brainrot: "🧠 Brainrot",
};

function createCategoryBadge(post, className = "post-category") {
  const badge = document.createElement("div");
  badge.className = className;
  const label = postCategoryLabels[post.category];
  if (label) {
    badge.textContent = label;
  } else {
    badge.hidden = true;
  }
  return badge;
}

function createCategorySelector(
  post,
  badges,
  { className, label, title = "Adicionar tag ao item" },
) {
  const control = document.createElement("label");
  control.className = className;
  control.title = title;

  const select = document.createElement("select");
  select.setAttribute("aria-label", label);
  select.add(new Option("Sem tag", ""));
  for (const [value, text] of Object.entries(postCategoryLabels)) {
    select.add(new Option(text, value));
  }
  select.value = post.category || "";
  select.addEventListener("change", async () => {
    select.disabled = true;
    try {
      const response = await fetch(
        `${postsApiUrl}/posts/${encodeURIComponent(post.id)}/category`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: select.value || null }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível atualizar a categoria.");
      }

      post.category = data.category;
      for (const badge of badges) {
        const categoryLabel = postCategoryLabels[post.category];
        if (categoryLabel) {
          badge.textContent = categoryLabel;
          badge.hidden = false;
        } else {
          badge.hidden = true;
        }
      }
      showNotification("Tag atualizada.", "success");
    } catch (error) {
      select.value = post.category || "";
      showNotification(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar a categoria.",
        "error",
      );
    } finally {
      select.disabled = false;
    }
  });

  control.append("🏷️ ", select);
  return control;
}

// Renderização, edição, exclusão e mídia do post
function createPostElement(post) {
  const postId = String(post.id);
  const article = document.createElement("article");
  article.className = "post";
  article.dataset.postId = postId;

  const postCategory = createCategoryBadge(post);

  if (isModeratorRole(loggedUser?.role)) {
    const categoryControl = createCategorySelector(
      post,
      [postCategory],
      {
        className: "post-category-control",
        label: "Categoria do post",
        title: "Adicionar tag ao post",
      },
    );
    article.append(postCategory, categoryControl);
  } else {
    article.appendChild(postCategory);
  }

  if (showsPostAuthors) {
    const authorName = post.author_name || "Usuário";
    const postHeader = document.createElement("div");
    postHeader.className = "post-header";

    const authorPhoto = createProfilePhoto(
      post.author_profile_photo,
      `Foto de perfil de ${authorName}`,
      "post-author-photo",
    );
    const author = document.createElement("span");
    author.className = "post-author";
    author.textContent = authorName;

    const authorInfo = document.createElement("div");
    authorInfo.className = "post-author-info";
    authorInfo.appendChild(author);

    if (post.created_at) {
      const date = new Date(post.created_at);

      if (!Number.isNaN(date.getTime())) {
        const time = document.createElement("time");
        time.className = "post-date";
        time.dateTime = date.toISOString();
        time.textContent = new Intl.DateTimeFormat("pt-BR", {
          dateStyle: "short",
          timeStyle: "short",
        }).format(date);

        authorInfo.appendChild(time);
      }
    }

    postHeader.append(authorPhoto, authorInfo);
    article.appendChild(postHeader);
  }

  const postTitle = document.createElement("h3");
  postTitle.className = "post-title";
  postTitle.textContent = post.title;
  const postText = document.createElement("p");
  postText.className = "post-content";
  postText.textContent = post.content;

  const postMedia = document.createElement("div");
  postMedia.className = "post-media";
  const visibleMedia = isProfilePage
    ? (post.media ?? []).filter((media) => media.status === "approved")
    : post.media ?? [];
  let hasUnavailableMedia = false;
  for (const media of visibleMedia) {
    const mediaUrl = getBrowserMediaUrl(media.url);
    if (!mediaUrl) {
      hasUnavailableMedia = true;
      continue;
    }

    const mediaLink = document.createElement("a");
    mediaLink.className = "post-media-link";
    mediaLink.href = mediaUrl;
    mediaLink.target = "_blank";
    mediaLink.rel = "noopener noreferrer";
    mediaLink.setAttribute("aria-label", `Abrir mídia do post ${post.title}`);

    const mediaElement = document.createElement(
      media.media_type === "video" ? "video" : "img",
    );
    mediaElement.src = mediaUrl;
    if (media.media_type === "video") {
      mediaElement.preload = "metadata";
      mediaElement.playsInline = true;
    } else {
      mediaElement.alt = `Mídia do post #${postId}`;
      mediaElement.loading = "lazy";
    }
    mediaLink.appendChild(mediaElement);
    postMedia.appendChild(mediaLink);
  }
  if (!visibleMedia.length || hasUnavailableMedia) {
    const emptyMedia = document.createElement("div");
    emptyMedia.className = "post-media-placeholder";
    emptyMedia.textContent = hasUnavailableMedia
      ? "Uma ou mais mídias não podem ser abertas neste endereço."
      : isProfilePage
        ? "Sem mídia publicada"
        : "Sem mídia anexada";
    postMedia.appendChild(emptyMedia);
  }

  const postActions = document.createElement("div");
  postActions.className = "post-actions";

  const likeButton = document.createElement("button");
  likeButton.className = "btn-like";
  likeButton.type = "button";
  likeButton.dataset.postId = postId;
  const likeCount = Number.isFinite(Number(post.like_count))
    ? Math.max(0, Number(post.like_count))
    : 0;
  updateLikeButton(likeButton, likeCount, Number(post.liked_by_user) === 1);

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
  const editPostButton = document.createElement("button");
  editPostButton.className = "btn-edit";
  editPostButton.type = "button";
  editPostButton.dataset.postId = postId;
  editPostButton.textContent = "✏️Editar Post";

  const deleteButton = document.createElement("button");
  deleteButton.className = "btn-delete";
  deleteButton.type = "button";
  deleteButton.dataset.postId = postId;
  const isPostAuthor =
    loggedUser && String(loggedUser.id) === String(post.author);
  const isModeratorDeletion =
    isModeratorRole(loggedUser?.role) && !isPostAuthor;
  deleteButton.textContent = isModeratorDeletion
    ? "🗑️Excluir (moderação)"
    : "🗑️Excluir";

  editPostButton.addEventListener("click", async () => {
    const title = window.prompt("Edite o título do post:", postTitle.textContent);
    if (title === null) {
      return;
    }

    const content = window.prompt("Edite o conteúdo do post:", postText.textContent);
    if (content === null) {
      return;
    }

    if (!title.trim() || title.trim().length > 200 || !content.trim()) {
      showNotification(
        "O título deve ter até 200 caracteres e o conteúdo não pode ficar vazio.",
        "error",
      );
      return;
    }

    editPostButton.disabled = true;
    try {
      const response = await fetch(
        `${postsApiUrl}/posts/${encodeURIComponent(postId)}`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível editar o post.");
      }

      postTitle.textContent = data.title;
      postText.textContent = data.content;
      showNotification("Post editado com sucesso.", "success");
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : "Não foi possível editar o post.",
        "error",
      );
    } finally {
      editPostButton.disabled = false;
    }
  });

  deleteButton.addEventListener("click", async () => {
    const confirmationMessage = isModeratorDeletion
      ? `Excluir permanentemente o post de ${post.author_name || "outro usuário"} e suas mídias?`
      : "Tem certeza de que deseja excluir este post e suas mídias?";
    if (!window.confirm(confirmationMessage)) {
      return;
    }

    deleteButton.disabled = true;
    try {
      const response = await fetch(
        `${postsApiUrl}/posts/${encodeURIComponent(postId)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível excluir o post.");
      }

      article.remove();
      showNotification(
        data.warning || "Post excluído com sucesso.",
        data.cleanup_pending ? "error" : "success",
      );
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : "Não foi possível excluir o post.",
        "error",
      );
      deleteButton.disabled = false;
    }
  });

  if (isPostAuthor) {
    postActions.append(deleteButton, editPostButton);
  } else if (isModeratorDeletion) {
    postActions.appendChild(deleteButton);
  }
  postActions.append(likeButton, commentButton, commentsButton);
  article.append(postMedia, postTitle, postText, postActions, commentModal);
  return article;
}

// Renderização e carregamento dos posts
function renderPosts(posts) {
  if (!postsList) {
    return;
  }

  postsList.replaceChildren();

  if (posts.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-posts-message";
    emptyMessage.textContent = "Ainda não há posts da comunidade.";
    postsList.appendChild(emptyMessage);
    return;
  }

  posts.forEach((post) => postsList.appendChild(createPostElement(post)));
}

function updateLikeButton(button, count, liked) {
  button.dataset.likeCount = String(count);
  button.classList.toggle("Curtido", liked);
  button.setAttribute("aria-pressed", String(liked));
  button.style.backgroundColor = liked ? "green" : "#3e438b";
  button.textContent = `${liked ? "✅Curtido" : "❤️Curtir"} · ${count}`;
}

async function loadPosts() {
  if (!postsList || !loggedUser) {
    return;
  }

  try {
    const postsUrl = isProfilePage
  ? `${postsApiUrl}/posts/me`
  : `${postsApiUrl}/posts${
      selectedPostCategory === "all"
        ? ""
        : `?category=${encodeURIComponent(selectedPostCategory)}`
    }`;
    const response = await fetch(postsUrl, {
      credentials: "include",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data.e || `Não foi possível carregar os posts (HTTP ${response.status}).`);
    }

    if (!Array.isArray(data)) {
      throw new Error("A resposta da API de posts é inválida.");
    }

    renderPosts(data);
  } catch (error) {
      showNotification(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os posts.",
        "error",
    );
  }
}

// Upload de mídia associado ao post
async function uploadMediaForPost(postId, mediaFile) {
  const mediaType = mediaFile.type.startsWith("video/")
    ? "video"
    : mediaFile.type.startsWith("image/")
      ? "image"
      : null;
  if (!mediaType) {
    throw new Error("Selecione uma imagem ou vídeo válido.");
  }

  const intent = await requestCloudinaryUploadIntent(
    `${postsApiUrl}/medias/upload-signature`,
    { post_id: postId, media_type: mediaType },
  );
  await uploadFileToCloudinary(mediaFile, intent);

  const response = await fetch(`${postsApiUrl}/medias`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ post_id: postId, upload_token: intent.upload_token }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.e || "Não foi possível enviar a mídia.");
  }
}

// Fila e moderação das mídias dos posts
async function loadPendingMedia({ notifyOnError = true } = {}) {
  if (!pendingMediaList || !isModeratorRole(loggedUser?.role)) {
    return false;
  }

  try {
    const response = await fetch(`${postsApiUrl}/medias/pending`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível carregar as mídias pendentes.");
    }
    if (!Array.isArray(data)) {
      throw new Error("A resposta de mídias pendentes é inválida.");
    }

    pendingMediaList.replaceChildren();
    if (data.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.textContent = "Não há mídias aguardando aprovação.";
      pendingMediaList.appendChild(emptyMessage);
      return true;
    }

    for (const media of data) {
      const item = document.createElement("article");
      item.className = "pending-media-item";
      const description = document.createElement("p");
      const cleanupPending = media.status === "rejected";
      description.textContent = cleanupPending
        ? `Remoção do arquivo pendente — ${media.content} — ${media.author_name}`
        : `${media.content} — ${media.author_name}`;
      if (!cleanupPending) {
        const mediaUrl = getBrowserMediaUrl(media.url);
        if (mediaUrl) {
          const preview = document.createElement(media.media_type === "video" ? "video" : "img");
          preview.src = mediaUrl;
          if (media.media_type === "video") {
            preview.controls = true;
          } else {
            preview.alt = `Mídia pendente: ${media.content}`;
          }
          item.appendChild(preview);
        } else {
          const unavailablePreview = document.createElement("p");
          unavailablePreview.textContent =
            "Prévia indisponível: o endereço da mídia não pode ser acessado pelo navegador.";
          item.appendChild(unavailablePreview);
        }
      }
      if (!cleanupPending) {
        const approveButton = document.createElement("button");
        approveButton.className = "approve-media";
        approveButton.type = "button";
        approveButton.dataset.mediaId = media.id;
        approveButton.textContent = "Aprovar";
        item.appendChild(approveButton);
      }
      const rejectButton = document.createElement("button");
      rejectButton.className = "reject-media";
      rejectButton.type = "button";
      rejectButton.dataset.mediaId = media.id;
      rejectButton.textContent = cleanupPending
        ? "Tentar remoção novamente"
        : "Rejeitar";
      item.append(description, rejectButton);
      pendingMediaList.appendChild(item);
    }
    return true;
  } catch (error) {
    console.error("Erro ao carregar mídias pendentes:", error);
    if (notifyOnError) {
      showNotification(error.message || "Não foi possível carregar as mídias pendentes.", "error");
    }
    return false;
  }
}

document.addEventListener("click", async (event) => {
  const rejectButton = event.target.closest(".reject-media");
  if (!rejectButton || !isModeratorRole(loggedUser?.role)) {
    return;
  }

  if (
    !window.confirm(
      "Rejeitar e remover esta mídia? O post e o texto serão mantidos.",
    )
  ) {
    return;
  }

  rejectButton.disabled = true;
  try {
    const response = await fetch(
      `${postsApiUrl}/medias/${encodeURIComponent(rejectButton.dataset.mediaId)}/reject`,
      { method: "DELETE", credentials: "include" },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível rejeitar a mídia.");
    }

    if (await loadPendingMedia({ notifyOnError: false })) {
      showNotification(
        "Mídia rejeitada e removida. O post foi mantido.",
        "success",
      );
    } else {
      rejectButton.closest(".pending-media-item")?.remove();
      showNotification(
        "Mídia rejeitada, mas não foi possível atualizar a fila. Recarregue a página.",
        "error",
      );
    }
  } catch (error) {
    console.error("Erro ao rejeitar mídia:", error);
    await loadPendingMedia({ notifyOnError: false });
    showNotification(
      error instanceof Error ? error.message : "Não foi possível rejeitar a mídia.",
      "error",
    );
    rejectButton.disabled = false;
  }
});

document.addEventListener("click", async (event) => {
  const approveButton = event.target.closest(".approve-media");
  if (!approveButton || !isModeratorRole(loggedUser?.role)) {
    return;
  }

  approveButton.disabled = true;
  try {
    const response = await fetch(
      `${postsApiUrl}/medias/${encodeURIComponent(approveButton.dataset.mediaId)}/approve`,
      { method: "PUT", credentials: "include" },
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível aprovar a mídia.");
    }

    await Promise.all([loadPendingMedia(), loadPosts()]);
    showNotification("Mídia aprovada.", "success");
  } catch (error) {
    console.error("Erro ao aprovar mídia:", error);
    showNotification(error.message || "Não foi possível aprovar a mídia.", "error");
    approveButton.disabled = false;
  }
});

// Criação de posts da comunidade
const communityPostModal = document.getElementById("communityPostModal");
const communityPostForm = document.getElementById("communityPostForm");
const closeCommunityPost = document.getElementById("closeCommunityPost");

if (communityPostButton && communityPostModal) {
  communityPostButton.addEventListener("click", () => {
    if (!loggedUser) {
      return;
    }
    communityPostModal.showModal();
    communityPostModal.classList.add("Modalactive");
  });
}

if (closeCommunityPost && communityPostModal) {
  closeCommunityPost.addEventListener("click", () => {
    communityPostModal.close();
    communityPostModal.classList.remove("Modalactive");
  });
}

let isSubmittingCommunityPost = false;

if (communityPostForm && communityPostModal) {
  const submitButton = communityPostForm.querySelector('button[type="submit"]');

  communityPostForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSubmittingCommunityPost) {
      return;
    }

    const title = communityPostForm.elements.title.value.trim();
    const content = communityPostForm.elements.content.value.trim();
    const category = communityPostForm.elements.category.value || null;
    const mediaFile = communityPostForm.elements.media.files[0];

    if (!loggedUser || !title || !content) {
      showNotification("Título e descrição são obrigatórios.", "error");
      return;
    }

    isSubmittingCommunityPost = true;
    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch(`${postsApiUrl}/posts`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, category }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível criar o post.");
      }

      let uploadError;
      if (mediaFile) {
        try {
          await uploadMediaForPost(data.id, mediaFile);
        } catch (error) {
          uploadError = error;
          console.error("Post criado, mas o envio da mídia falhou:", error);
        }
      }

      await Promise.all([loadPosts(), loadPendingMedia()]);
      communityPostForm.reset();
      communityPostModal.close();
      communityPostModal.classList.remove("Modalactive");
      if (uploadError) {
        showNotification(
          `Post publicado, mas a mídia não foi enviada: ${uploadError.message}`,
          "error",
        );
      } else {
        showNotification(
          mediaFile
            ? "Post publicado; a mídia aguardará aprovação."
            : "Post publicado.",
          "success",
        );
      }
    } catch (error) {
      console.error("Erro ao criar post da comunidade:", error);
      showNotification(error.message || "Não foi possível criar o post.", "error");
    } finally {
      isSubmittingCommunityPost = false;
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

// Comentários: abertura, listagem, criação e fechamento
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
      const data = await response.json().catch(() => ({}));
      if (handleApiSessionError(response)) {
        return;
      }
      throw new Error(data.e || "Não foi possível carregar os comentários.");
    }

    const comments = await response.json();
    commentsList.replaceChildren();
    comments.forEach((item) =>
      appendComment(
        commentsList,
        item.username,
        item.content,
        item.profile_photo,
      ),
    );
  } catch (error) {
    console.error("Erro ao carregar comentários:", error);
    showNotification(
      error instanceof Error
        ? error.message
        : "Não foi possível carregar os comentários.",
      "error",
    );
  }
}

function appendComment(commentsList, username, content, profilePhoto) {
  const commentItem = document.createElement("li");
  const comment = document.createElement("div");
  const author = document.createElement("h4");
  const text = document.createElement("p");

  comment.className = "comment";
  author.textContent = username;
  text.textContent = content;

  if (showsPostAuthors) {
    const authorHeader = document.createElement("div");
    authorHeader.className = "comment-author-header";
    authorHeader.append(
      createProfilePhoto(
        profilePhoto,
        `Foto de perfil de ${username}`,
        "comment-author-photo",
      ),
      author,
    );
    comment.append(authorHeader, text);
  } else {
    comment.append(author, text);
  }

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
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (handleApiSessionError(response)) {
        return;
      }
      throw new Error(data.e || "Não foi possível salvar o comentário.");
    }

    appendComment(
      commentsList,
      data.username,
      data.content,
      data.profile_photo,
    );
    commentForm.reset();
  } catch (error) {
    console.error("Erro ao salvar comentário:", error);
    showNotification(
      error instanceof Error
        ? error.message
        : "Não foi possível salvar o comentário.",
      "error",
    );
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

// Filtro de categorias do feed
//Posts filter(filtro de categorias) (posts.html e profile.html)
const postCategoryFilters = document.getElementById("postCategoryFilters");
let selectedPostCategory = "all";

postCategoryFilters?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest("button[data-category]");
  if (!button || !postCategoryFilters.contains(button)) return;

  selectedPostCategory = button.dataset.category;

  postCategoryFilters.querySelectorAll("button[data-category]").forEach((filter) => {
    filter.setAttribute(
      "aria-pressed",
      String(filter.dataset.category === selectedPostCategory),
    );
  });

  loadPosts();
});
*/
