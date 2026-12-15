

/*
PRIMEIRO ORGANIZAR OS ARQUIVOS E DEPOIS VERIFICAR SE FUNCIONA, 
POIS ESTÁ COM ERRO DE SINTAXE, 
NÃO ESTÁ FECHANDO A FUNÇÃO createPostElement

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
}*/