import {
  handleApiSessionError,
  showNotification,
} from "./interface.js";
import {
  requestCloudinaryUploadIntent,
  uploadFileToCloudinary,
} from "./cloudinaryUpload.js";

// Script da página de configurações.
// O botão/formulário deve ter id="deleteAccountButton" ou id="deleteAccountForm".
const apiBaseUrl = window.location.origin;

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

const deleteAccountButton = document.getElementById("delete-account");
const deleteAccountForm = document.getElementById("deleteAccountForm");
const settingsMessage = document.getElementById("delete-message");
const photoInput = document.getElementById("photo");
const savePhotoButton = document.getElementById("save-photo");
const profilePreview = document.getElementById("profile-preview");
const photoMessage = document.getElementById("photo-message");
const usernameForm = document.getElementById("username-form");
const usernameInput = document.getElementById("username");
const currentUsername = document.getElementById("current-username");
const usernameMessage = document.getElementById("username-message");
const roleManagement = document.getElementById("role-management");
const roleSearchForm = document.getElementById("role-search-form");
const roleSearchInput = document.getElementById("role-search");
const roleUsersList = document.getElementById("role-users-list");
const roleManagementMessage = document.getElementById(
  "role-management-message",
);

let loggedUser = null;

function updateFeedback(element, message, isError = false) {
  if (!element) return;

  element.textContent = message;
  element.className = isError ? "feedback error" : "feedback success";
}

function showUsernameMessage(message, isError = false) {
  updateFeedback(usernameMessage, message, isError);
}

function showSettingsMessage(message, isError = false) {
  updateFeedback(settingsMessage, message, isError);
}

function showPhotoMessage(message, isError = false) {
  updateFeedback(photoMessage, message, isError);
}

function showRoleManagementMessage(message, isError = false) {
  updateFeedback(roleManagementMessage, message, isError);
}

async function loadRoleUsers(query = "") {
  if (!roleUsersList || loggedUser?.role !== "root") {
    return;
  }

  showRoleManagementMessage("Carregando usuários...");
  roleUsersList.replaceChildren();

  try {
    const search = new URLSearchParams();
    if (query) {
      search.set("q", query);
    }
    const response = await fetch(
      `${apiBaseUrl}/usuarios/admin${search.size ? `?${search}` : ""}`,
      { credentials: "include" },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (handleApiSessionError(response)) {
        return;
      }
      throw new Error(data.e || "Não foi possível carregar os usuários.");
    }

    for (const user of data) {
      const row = document.createElement("tr");
      const usernameCell = document.createElement("td");
      usernameCell.textContent = user.username;
      const emailCell = document.createElement("td");
      emailCell.textContent = user.email;
      const roleCell = document.createElement("td");
      const roleSelect = document.createElement("select");
      roleSelect.setAttribute("aria-label", `Papel de ${user.username}`);
      const isRootAccount = user.role === "root";
      if (isRootAccount) {
        roleSelect.add(new Option("Root", "root"));
      } else {
        roleSelect.add(new Option("Usuário", "user"));
        roleSelect.add(new Option("Moderador", "moderator"));
      }
      roleSelect.value = user.role;
      roleSelect.disabled = isRootAccount;
      roleCell.appendChild(roleSelect);

      const actionCell = document.createElement("td");
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.textContent = "Salvar";
      saveButton.disabled = isRootAccount;
      saveButton.addEventListener("click", async () => {
        saveButton.disabled = true;
        try {
          const update = await fetch(
            `${apiBaseUrl}/usuarios/admin/${encodeURIComponent(user.id)}/role`,
            {
              method: "PUT",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({ role: roleSelect.value }),
            },
          );
          const result = await update.json().catch(() => ({}));
          if (!update.ok) {
            if (handleApiSessionError(update)) {
              return;
            }
            throw new Error(
              result.e || "Não foi possível atualizar o papel do usuário.",
            );
          }

          user.role = result.role;
          roleSelect.value = result.role;
          showRoleManagementMessage(
            `Papel de ${result.username} atualizado para ${result.role}.`,
          );
        } catch (error) {
          showRoleManagementMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível atualizar o papel do usuário.",
            true,
          );
        } finally {
          saveButton.disabled = false;
        }
      });
      actionCell.appendChild(saveButton);
      row.append(usernameCell, emailCell, roleCell, actionCell);
      roleUsersList.appendChild(row);
    }

    showRoleManagementMessage(
      data.length === 0
        ? "Nenhum usuário encontrado."
        : `${data.length} usuário(s) encontrado(s).`,
    );
  } catch (error) {
    showRoleManagementMessage(
      error instanceof Error
        ? error.message
        : "Não foi possível carregar os usuários.",
      true,
    );
  }
}

if (loggedUser?.profile_photo && profilePreview) {
  profilePreview.src = loggedUser.profile_photo;
}

photoInput?.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file) {
    savePhotoButton.disabled = true;
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showPhotoMessage("Escolha uma imagem JPG, PNG ou WebP.", true);
    savePhotoButton.disabled = true;
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    showPhotoMessage("A imagem deve ter no máximo 5 MB.", true);
    savePhotoButton.disabled = true;
    return;
  }

  profilePreview.src = URL.createObjectURL(file);
  savePhotoButton.disabled = false;
  showPhotoMessage("");
});

savePhotoButton?.addEventListener("click", async () => {
  if (!loggedUser?.id || !photoInput?.files?.[0]) {
    showPhotoMessage("Faça login e selecione uma imagem.", true);
    return;
  }

  const photo = photoInput.files[0];
  savePhotoButton.disabled = true;
  showPhotoMessage("Enviando foto...");

  try {
    const intent = await requestCloudinaryUploadIntent(
      `${apiBaseUrl}/usuarios/me/photo/upload-signature`,
    );
    await uploadFileToCloudinary(photo, intent);

    const resposta = await fetch(
      `${apiBaseUrl}/usuarios/me/photo`,
      {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upload_token: intent.upload_token }),
      },
    );
    const data = await resposta.json();
    if (!resposta.ok) {
      throw new Error(data.e || data.error || "Não foi possível salvar a foto.");
    }

    loggedUser.profile_photo = data.profile_photo;
    profilePreview.src =
      getBrowserMediaUrl(data.profile_photo) ||
      "/public/images/default-profile.svg";
    photoInput.value = "";
    showPhotoMessage(
      data.warning || "Foto atualizada com sucesso.",
      Boolean(data.warning),
    );
  } catch (error) {
    showPhotoMessage(
      error instanceof Error ? error.message : "Erro de conexão com a API.",
      true,
    );
  } finally {
    savePhotoButton.disabled = false;
  }
});

async function deleteAccount() {
  if (!loggedUser?.id) {
    showSettingsMessage("Faça login para excluir sua conta.", true);
    return;
  }

  if (
    !window.confirm(
      "Tem certeza de que deseja excluir sua conta? Essa ação não pode ser desfeita.",
    )
  ) {
    return;
  }

  const gatilho =
    deleteAccountButton ||
    deleteAccountForm?.querySelector("button[type='submit']");
  if (gatilho) {
    // Desativa o botão para impedir cliques duplicados enquanto a exclusão é processada.
    gatilho.disabled = true;
  }
  // Informa ao usuário que a solicitação de exclusão da conta está em andamento.
  showSettingsMessage("Excluindo conta...");

  try {
    const resposta = await fetch(
      `${apiBaseUrl}/usuarios/${encodeURIComponent(loggedUser.id)}`,
      {
        method: "DELETE",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      },
    );

    let data = {};
    try {
      data = await resposta.json();
    } catch {
      // A API pode responder sem conteúdo.
    }

    if (!resposta.ok) {
      throw new Error(data.e || data.error || "Não foi possível excluir a conta.");
    }

    if (data.warning) {
      showSettingsMessage(data.warning, true);
      window.setTimeout(() => {
        window.location.href = "index.html";
      }, 3000);
    } else {
      showSettingsMessage("Conta excluída com sucesso.");
      window.location.href = "index.html";
    }
  } catch (error) {
    showSettingsMessage(
      //Erro de instância tratado
      error instanceof Error ? error.message : "Erro de conexão com a API.",
      true,
    );
    if (gatilho) {
      gatilho.disabled = false;
    }
  }
}

deleteAccountButton?.addEventListener("click", deleteAccount);
deleteAccountForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  deleteAccount();
});

async function loadAuthenticatedUser() {
  try {
    const response = await fetch(`${apiBaseUrl}/auth/me`, {
      credentials: "include",
    });

    if (!response.ok) {
      handleApiSessionError(response);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
      return;
    }

    loggedUser = await response.json();
    if (profilePreview) {
      profilePreview.src =
        getBrowserMediaUrl(loggedUser.profile_photo) ||
        "/public/images/default-profile.svg";
    }
    const currentUsername = document.getElementById("current-username");
    if (currentUsername) {
      currentUsername.textContent = loggedUser.username;
    }
    if (usernameInput) {
      usernameInput.value = loggedUser.username;
    }
    if (loggedUser.role === "root" && roleManagement) {
      roleManagement.hidden = false;
      await loadRoleUsers();
    }
  } catch (error) {
    showNotification(error.message || "Você precisa estar logado.", "error");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
  }
}

loadAuthenticatedUser();

roleSearchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  loadRoleUsers(roleSearchInput?.value.trim() || "");
});

usernameForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = usernameInput?.value.trim() || "";
  if (!/^[A-Za-z0-9._-]{3,24}$/.test(username)) {
    showUsernameMessage(
      "Use de 3 a 24 caracteres: letras, números, ponto, hífen ou sublinhado.",
      true,
    );
    return;
  }

  const submitButton = usernameForm.querySelector("button[type='submit']");
  if (submitButton) {
    submitButton.disabled = true;
  }
  showUsernameMessage("Salvando nome...");

  try {
    const response = await fetch(`${apiBaseUrl}/usuarios/me/username`, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ username }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.e || "Não foi possível atualizar o nome.");
    }

    loggedUser = { ...loggedUser, username: data.username };
    if (currentUsername) {
      currentUsername.textContent = data.username;
    }
    usernameInput.value = data.username;
    showUsernameMessage("Nome de usuário atualizado com sucesso.");
  } catch (error) {
    showUsernameMessage(
      error instanceof Error ? error.message : "Erro de conexão com a API.",
      true,
    );
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
});
