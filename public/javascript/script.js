import {
  handleApiSessionError,
  showNotification,
} from "./interface.js";
import {
  requestCloudinaryUploadIntent,
  uploadFileToCloudinary,
} from "./cloudinaryUpload.js";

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

const navigation = document.querySelector("nav.navegation");
const isProfileNavigation = Boolean(document.querySelector(".postsProfile"));
const mobileNavigationQuery = window.matchMedia("(max-width: 800px)");

function updateNavigationPosition() {
  if (!navigation) {
    return;
  }

  const isMobile = mobileNavigationQuery.matches;
  const isScrolled = window.scrollY > 0;
  const stickToTop = !isMobile && isProfileNavigation && isScrolled;
  const stickToBottom =
    isMobile || (!isProfileNavigation && isScrolled);

  navigation.classList.toggle("nav-fixed-top", stickToTop);
  navigation.classList.toggle("nav-fixed-bottom", stickToBottom);
  document.body.classList.toggle("navigation-at-bottom", stickToBottom);
}

if (navigation) {
  window.addEventListener("scroll", updateNavigationPosition, {
    passive: true,
  });
  window.addEventListener("resize", updateNavigationPosition);
  mobileNavigationQuery.addEventListener("change", updateNavigationPosition);
  updateNavigationPosition();
}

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

// Script para o botão de login (posts.html, index.html)
const loginButton = document.getElementById("loginButton");
const loginModal = document.getElementById("loginModal");
const loginForm = document.querySelector(".loginForm");
const logoutButton = document.getElementById("logoutButton");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profilePhoto = document.querySelector(".profilePhoto");
const editProfilePhotoButton = document.getElementById("editProfilePhotoButton");
const profilePhotoEditor = document.getElementById("profilePhotoEditor");
const profilePhotoInput = document.getElementById("profilePhotoInput");
const saveProfilePhotoButton = document.getElementById("saveProfilePhoto");
const cancelProfilePhotoButton = document.getElementById("cancelProfilePhoto");
const profilePhotoMessage = document.getElementById("profilePhotoMessage");
const sidebarProfilePhoto = document.querySelector(".sidebar-profile-photo");
const profileUserName = document.querySelector(".userName");
const profileBio = document.querySelector(".bio");
const moderatorUploadButton = document.querySelector(".uploadSource");
const isPostsPage = Boolean(document.querySelector(".auth-required-message"));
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
  if (profilePhoto) {
    profilePhoto.src =
      getBrowserMediaUrl(user?.profile_photo) ||
      "/public/images/default-profile.svg";
  }
  if (editProfilePhotoButton) {
    editProfilePhotoButton.hidden = !user;
  }
  if (!user && profilePhotoEditor) {
    profilePhotoEditor.hidden = true;
  }
  if (sidebarProfilePhoto) {
    sidebarProfilePhoto.src =
      getBrowserMediaUrl(user?.profile_photo) ||
      "/public/images/default-profile.svg";
  }
  if (profileUserName && user?.username) {
    profileUserName.textContent = user.username;
  }
  if (profileBio && user?.bio) {
    profileBio.textContent = user.bio;
  }
  if (moderatorUploadButton) {
    moderatorUploadButton.hidden = !isModeratorRole(user?.role);
  }
  if (communityPostButton) {
    communityPostButton.hidden = !user;
  }
  if (moderationQueue) {
    moderationQueue.hidden = !isModeratorRole(user?.role);
  }
  if (loginButton) {
    const loginButtonParent = loginButton.parentElement; // Seleciona o <li> pai do botão
    if (user) {
        // Esconde todo o <li> quando logado para remover o background roxo
        loginButtonParent.style.display = "none";
    } else {
        // Mostra o <li> quando não está logado
        loginButtonParent.style.display = "";
    }
  }
  if (logoutButton) {
    logoutButton.style.display = user ? "" : "none";
  }
  if (profileLink) {
    profileLink.style.display = user ? "" : "none";
  }
  document
    .querySelectorAll('a[href$="forms.html"], #sendProfileEmailForm')
    .forEach((registrationAction) => {
      const registrationItem =
        registrationAction.closest("li") || registrationAction;
      registrationItem.style.display = user ? "none" : "";
    });
}

let loggedUser = null;
updateAuthUI(null);

let profilePhotoPreviewUrl = null;

function showProfilePhotoMessage(message, isError = false) {
  if (!profilePhotoMessage) {
    return;
  }
  profilePhotoMessage.textContent = message;
  profilePhotoMessage.classList.toggle("error", isError);
}

function clearProfilePhotoPreview() {
  if (profilePhotoPreviewUrl) {
    URL.revokeObjectURL(profilePhotoPreviewUrl);
    profilePhotoPreviewUrl = null;
  }
  if (profilePhotoInput) {
    profilePhotoInput.value = "";
  }
  if (saveProfilePhotoButton) {
    saveProfilePhotoButton.disabled = true;
  }
  if (profilePhoto) {
    profilePhoto.src =
      getBrowserMediaUrl(loggedUser?.profile_photo) ||
      "/public/images/default-profile.svg";
  }
}

editProfilePhotoButton?.addEventListener("click", () => {
  if (!loggedUser?.id) {
    showNotification("Faça login para alterar sua foto de perfil.", "error");
    return;
  }
  if (profilePhotoEditor) {
    profilePhotoEditor.hidden = false;
  }
  profilePhotoInput?.click();
});

profilePhotoInput?.addEventListener("change", () => {
  const photo = profilePhotoInput.files?.[0];
  if (!photo) {
    return;
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
    showProfilePhotoMessage("Escolha uma imagem JPG, PNG ou WebP.", true);
    saveProfilePhotoButton.disabled = true;
    return;
  }
  if (photo.size > 5 * 1024 * 1024) {
    showProfilePhotoMessage("A imagem deve ter no máximo 5 MB.", true);
    saveProfilePhotoButton.disabled = true;
    return;
  }

  if (profilePhotoPreviewUrl) {
    URL.revokeObjectURL(profilePhotoPreviewUrl);
  }
  profilePhotoPreviewUrl = URL.createObjectURL(photo);
  profilePhoto.src = profilePhotoPreviewUrl;
  saveProfilePhotoButton.disabled = false;
  showProfilePhotoMessage("");
});

cancelProfilePhotoButton?.addEventListener("click", () => {
  clearProfilePhotoPreview();
  showProfilePhotoMessage("");
  if (profilePhotoEditor) {
    profilePhotoEditor.hidden = true;
  }
});

saveProfilePhotoButton?.addEventListener("click", async () => {
  const photo = profilePhotoInput?.files?.[0];
  if (!loggedUser?.id || !photo) {
    showProfilePhotoMessage("Faça login e selecione uma imagem.", true);
    return;
  }

  saveProfilePhotoButton.disabled = true;
  cancelProfilePhotoButton.disabled = true;
  showProfilePhotoMessage("Enviando foto...");

  try {
    const intent = await requestCloudinaryUploadIntent(
      `${postsApiUrl}/usuarios/me/photo/upload-signature`,
    );
    await uploadFileToCloudinary(photo, intent);

    const response = await fetch(`${postsApiUrl}/usuarios/me/photo`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ upload_token: intent.upload_token }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (handleApiSessionError(response)) {
        return;
      }
      throw new Error(data.e || "Não foi possível atualizar a foto.");
    }

    loggedUser = { ...loggedUser, profile_photo: data.profile_photo };
    updateAuthUI(loggedUser);
    clearProfilePhotoPreview();
    profilePhotoEditor.hidden = true;
    showNotification(
      data.warning || "Foto de perfil atualizada.",
      data.warning ? "error" : "success",
    );
  } catch (error) {
    showProfilePhotoMessage(
      error instanceof Error ? error.message : "Não foi possível atualizar a foto.",
      true,
    );
  } finally {
    saveProfilePhotoButton.disabled = !profilePhotoInput?.files?.[0];
    cancelProfilePhotoButton.disabled = false;
  }
});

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
    const mediaKind = media.media_type === "video" ? "vídeo" : "imagem";
    mediaLink.setAttribute(
      "aria-label",
      `Abrir ${mediaKind} do post ${post.title} em uma nova aba`,
    );
    mediaLink.dataset.mediaType = media.media_type === "video" ? "video" : "image";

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
    const mediaIndicator = document.createElement("span");
    mediaIndicator.className = "post-media-indicator";
    mediaIndicator.setAttribute("aria-hidden", "true");
    mediaIndicator.textContent = media.media_type === "video" ? "▶" : "🖼️";

    mediaLink.append(mediaElement, mediaIndicator);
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

    if (
      !title.trim() ||
      title.trim().length > 100 ||
      !content.trim() ||
      content.trim().length > 300
    ) {
      showNotification(
        "O título deve ter até 100 caracteres e a descrição até 300.",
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

function renderSkeletons(container, type, count) {
  if (!container) {
    return;
  }

  container.setAttribute("aria-busy", "true");
  if (container.childElementCount > 0) {
    return;
  }

  const shapesByType = {
    post: ["media", "line", "line-short"],
    catalog: ["media", "line"],
    comment: ["avatar", "line", "line-short"],
    pending: ["media", "line", "line-short"],
  };
  const tagName = type === "comment" ? "li" : "div";
  const skeletons = Array.from({ length: count }, () => {
    const skeleton = document.createElement(tagName);
    skeleton.className = `loading-skeleton loading-skeleton-${type}`;
    skeleton.setAttribute("aria-hidden", "true");

    for (const shape of shapesByType[type]) {
      const block = document.createElement("span");
      block.className = `loading-skeleton-shape loading-skeleton-${shape}`;
      skeleton.appendChild(block);
    }

    return skeleton;
  });

  container.replaceChildren(...skeletons);
}

function clearSkeletons(container) {
  if (!container) {
    return;
  }

  container.querySelectorAll(".loading-skeleton").forEach((skeleton) => {
    skeleton.remove();
  });
  container.setAttribute("aria-busy", "false");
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

  renderSkeletons(postsList, "post", 3);

  try {
    const categoryQuery =
      selectedPostCategory === "all"
        ? ""
        : `?category=${encodeURIComponent(selectedPostCategory)}`;
    const postsUrl = `${postsApiUrl}${
      isProfilePage ? "/posts/me" : "/posts"
    }${categoryQuery}`;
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
  } finally {
    clearSkeletons(postsList);
  }
}
//Catalogos
function createCatalogCard(post) {
  const card = document.createElement("article");
  card.className = "card catalog-card";
  card.dataset.postId = post.id;
  card.setAttribute("aria-label", `Abrir item: ${post.content}`);
  card.addEventListener("click", (event) => {
    if (event.target.closest(".catalog-delete-button")) {
      return;
    }
    openCatalogItem(post);
  });

  const categoryBadge = createCategoryBadge(
    post,
    "post-category catalog-card-category",
  );
  post.catalogCategoryBadge = categoryBadge;
  card.appendChild(categoryBadge);

  const openButton = document.createElement("button");
  openButton.className = "catalog-card-open";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `Abrir item: ${post.content}`);

  const media = post.media?.[0];
  if (media) {
    const mediaUrl = getBrowserMediaUrl(media.url);
    if (mediaUrl) {
      const preview = document.createElement(
        media.media_type === "video" ? "video" : "img",
      );
      preview.src = mediaUrl;
      if (media.media_type === "video") {
        preview.muted = true;
        preview.playsInline = true;
        preview.preload = "metadata";
      } else {
        preview.alt = "";
        preview.loading = "lazy";
      }
      openButton.appendChild(preview);
    }
  }

  const description = document.createElement("span");
  description.className = "catalog-card-description";
  description.textContent = post.content;
  openButton.appendChild(description);
  card.appendChild(openButton);

  if (isModeratorRole(loggedUser?.role)) {
    const deleteButton = document.createElement("button");
    deleteButton.className = "btn-delete catalog-delete-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Excluir item do catálogo");
    deleteButton.title = "Excluir item do catálogo";
    deleteButton.textContent = "🗑️";
    card.appendChild(deleteButton);
  }

  return card;
}

function openCatalogItem(post) {
  if (!catalogItemModal || !catalogItemDetail) {
    return;
  }

  catalogItemDetail.replaceChildren();
  const categoryBadge = createCategoryBadge(
    post,
    "post-category catalog-detail-category",
  );
  catalogItemDetail.appendChild(categoryBadge);
  if (isModeratorRole(loggedUser?.role)) {
    catalogItemDetail.appendChild(
      createCategorySelector(
        post,
        [categoryBadge, post.catalogCategoryBadge],
        {
          className: "catalog-category-control",
          label: "Categoria do item do catálogo",
        },
      ),
    );
  }

  let hasUnavailableMedia = false;
  for (const media of post.media ?? []) {
    const mediaUrl = getBrowserMediaUrl(media.url);
    if (!mediaUrl) {
      hasUnavailableMedia = true;
      continue;
    }

    const mediaElement = document.createElement(
      media.media_type === "video" ? "video" : "img",
    );
    mediaElement.src = mediaUrl;
    if (media.media_type === "video") {
      mediaElement.controls = true;
      mediaElement.playsInline = true;
    } else {
      mediaElement.alt = post.content;
    }
    catalogItemDetail.appendChild(mediaElement);
  }

  if (hasUnavailableMedia) {
    const unavailableMedia = document.createElement("p");
    unavailableMedia.textContent =
      "Uma ou mais mídias não podem ser abertas neste endereço.";
    catalogItemDetail.appendChild(unavailableMedia);
  }

  const description = document.createElement("p");
  description.textContent = post.content;
  catalogItemDetail.appendChild(description);
  catalogItemModal.showModal();
}

async function loadCatalog() {
  if (!catalogList || !loggedUser) {
    return;
  }

  renderSkeletons(catalogList, "catalog", 4);

  try {
    const response = await fetch(`${postsApiUrl}/catalog`, {
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível carregar o catálogo.");
    }
    if (!Array.isArray(data)) {
      throw new Error("A resposta do catálogo é inválida.");
    }

    catalogList.replaceChildren();
    if (data.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-posts-message";
      emptyMessage.textContent = "O catálogo ainda não tem itens publicados.";
      catalogList.appendChild(emptyMessage);
      return;
    }
    data.forEach((post) => catalogList.appendChild(createCatalogCard(post)));
  } catch (error) {
    console.error("Erro ao carregar o catálogo:", error);
    showNotification(error.message || "Não foi possível carregar o catálogo.", "error");
  } finally {
    clearSkeletons(catalogList);
  }
}
catalogList?.addEventListener("click", async (event) => {
  const deleteButton = event.target.closest(".catalog-delete-button");
  if (!deleteButton) {
    return;
  }

  const postId = deleteButton.closest(".catalog-card")?.dataset.postId;

  if (!postId || !isModeratorRole(loggedUser?.role)) {
    return;
  }

  try {
    const response = await fetch(
      `${postsApiUrl}/catalog/${encodeURIComponent(postId)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.e || "Não foi possível excluir o item do catálogo.");
    }
    await loadCatalog();
  } catch (error) {
    console.error("Erro ao excluir item do catálogo:", error);
    showNotification(
      error instanceof Error
        ? error.message
        : "Não foi possível excluir o item do catálogo.",
      "error",
    );
  }
});

async function loadPendingMedia({ notifyOnError = true } = {}) {
  if (!pendingMediaList || !isModeratorRole(loggedUser?.role)) {
    return false;
  }

  renderSkeletons(pendingMediaList, "pending", 2);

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
  } finally {
    clearSkeletons(pendingMediaList);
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

function clearPosts() {
  for (const container of [postsList, catalogList, pendingMediaList]) {
    if (!container) {
      continue;
    }

    container.replaceChildren();
    container.setAttribute("aria-busy", "false");
  }
}

async function restoreAuthenticatedUser() {
  renderSkeletons(postsList, "post", 3);
  renderSkeletons(catalogList, "catalog", 4);

  try {
    const response = await fetch(`${postsApiUrl}/auth/me`, {
      credentials: "include",
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      if (
        error.code !== "UNAUTHENTICATED" &&
        handleApiSessionError(response)
      ) {
        updateAuthUI(null);
        clearPosts();
        return;
      }
      loggedUser = null;
      updateAuthUI(null);
      clearPosts();
      return;
    }

    loggedUser = await response.json();
    updateAuthUI(loggedUser);
    await Promise.all([loadPosts(), loadCatalog(), loadPendingMedia()]);
  } catch (error) {
    loggedUser = null;
    updateAuthUI(null);
    clearPosts();
    console.error("Não foi possível verificar a sessão:", error);
  }
}

restoreAuthenticatedUser();

if (loginButton && loginModal) {
  loginButton.addEventListener("click", () => {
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
      const response = await fetch(`${postsApiUrl}/auth/login`, {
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
      await Promise.all([loadPosts(), loadCatalog(), loadPendingMedia()]);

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
      await fetch(`${postsApiUrl}/auth/logout`, {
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

async function removePostAfterCatalogUploadFailure(postId, mediaError) {
  try {
    const response = await fetch(`${postsApiUrl}/posts/${postId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!response.ok) {
      console.error("Não foi possível remover o item do catálogo após falha no upload.", {
        postId,
        mediaError,
        status: response.status,
      });
    }
  } catch (cleanupError) {
    console.error("Não foi possível remover o item do catálogo após falha no upload.", {
      postId,
      mediaError,
      cleanupError,
    });
  }
}

const createCatalogButton = document.querySelector(".uploadSource");
const createCatalogModal = document.getElementById("createCatalogModal");
const createCatalogForm = document.getElementById("createCatalogForm");
const closeCatalogModal = document.getElementById("closeCatalogModal");

if (createCatalogButton && createCatalogModal) {
  createCatalogButton.addEventListener("click", () => {
    if (!isModeratorRole(loggedUser?.role)) {
      return;
    }
    createCatalogModal.showModal();
    createCatalogModal.classList.add("Modalactive");
  });
}

if (closeCatalogModal && createCatalogModal) {
  closeCatalogModal.addEventListener("click", () => {
    createCatalogModal.close();
    createCatalogModal.classList.remove("Modalactive");
  });
}

if (createCatalogForm && createCatalogModal) {
  createCatalogForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = createCatalogForm.elements.content.value.trim();
    const mediaFile = createCatalogForm.elements.media.files[0];

    if (!isModeratorRole(loggedUser?.role) || !content || !mediaFile) {
      showNotification("Informe a descrição e selecione uma imagem ou vídeo.", "error");
      return;
    }

    try {
      const response = await fetch(`${postsApiUrl}/catalog`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.e || "Não foi possível criar o item do catálogo.");
      }

      try {
        await uploadMediaForPost(data.id, mediaFile);
      } catch (error) {
        await removePostAfterCatalogUploadFailure(data.id, error.message);
        throw error;
      }

      await Promise.all([loadCatalog(), loadPendingMedia()]);
      createCatalogForm.reset();
      createCatalogModal.close();
      createCatalogModal.classList.remove("Modalactive");
      showNotification("Item adicionado; a mídia aguardará aprovação.", "success");
    } catch (error) {
      console.error("Erro ao adicionar item ao catálogo:", error);
      showNotification(error.message || "Não foi possível adicionar o item.", "error");
    }
  });
}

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
  const submitButtonLabel = submitButton?.textContent.trim() || "Publicar";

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

    if (title.length > 100 || content.length > 300) {
      showNotification(
        "O título deve ter até 100 caracteres e a descrição até 300.",
        "error",
      );
      return;
    }

    isSubmittingCommunityPost = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Publicando post...";
      submitButton.classList.add("is-loading");
      submitButton.setAttribute("aria-busy", "true");
      submitButton.setAttribute("aria-live", "polite");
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
        submitButton.textContent = submitButtonLabel;
        submitButton.classList.remove("is-loading");
        submitButton.removeAttribute("aria-busy");
        submitButton.removeAttribute("aria-live");
      }
    }
  });
}

const closeCatalogDetail = document.getElementById("closeCatalogDetail");
if (closeCatalogDetail && catalogItemModal) {
  closeCatalogDetail.addEventListener("click", () => catalogItemModal.close());
}

// Abrir e fechar modais de comentários (posts.html)
function openCommentModal(postId, focusInput = false) {
  const modal = document.getElementById(`comment-section-${postId}`);

  if (!modal) {
    return;
  }

  modal.dataset.feedScrollX = String(window.scrollX);
  modal.dataset.feedScrollY = String(window.scrollY);

  modal.classList.add("Modalactive");
  if (!modal.open) {
    modal.showModal();
  }

  loadComments(postId, modal);

  if (focusInput) {
    const input = modal.querySelector('input[name="comment"]');
    if (input) {
      input.focus({ preventScroll: true });
    }
  }

  window.scrollTo({
    left: Number(modal.dataset.feedScrollX),
    top: Number(modal.dataset.feedScrollY),
    behavior: "auto",
  });
}

function restoreCommentModalScroll(modal) {
  if (!modal?.dataset.feedScrollX || !modal.dataset.feedScrollY) {
    return;
  }

  window.scrollTo({
    left: Number(modal.dataset.feedScrollX),
    top: Number(modal.dataset.feedScrollY),
    behavior: "auto",
  });
}

document.addEventListener(
  "close",
  (event) => {
    const modal = event.target.closest?.(".comment-section");
    if (!modal) {
      return;
    }
    modal.classList.remove("Modalactive");
    restoreCommentModalScroll(modal);
  },
  true,
);

async function loadComments(postId, modal) {
  const commentsList = modal.querySelector(".comments-list");
  if (!commentsList) {
    return;
  }

  renderSkeletons(commentsList, "comment", 3);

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
  } finally {
    clearSkeletons(commentsList);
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
      const requisicao = await fetch(`${postsApiUrl}/usuarios/me/bio`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bio: novaBio }),
      });
      const resposta = await requisicao.json().catch(() => ({}));
      if (!requisicao.ok) {
        throw new Error(
          resposta.e || "Não foi possível atualizar a bio.",
        );
      }

      loggedUser.bio = resposta.bio;
      bioText.textContent = resposta.bio;
      bioText.contentEditable = "false";
    } catch (error) {
      console.error("Erro ao atualizar a bio: ", error);
      showNotification(
        error instanceof Error ? error.message : "Não foi possível atualizar a bio.",
        "error",
      );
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
    const dados = await fetch(`${postsApiUrl}/usuarios`, {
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