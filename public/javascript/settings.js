// Script da página de configurações.
// O botão/formulário deve ter id="deleteAccountButton" ou id="deleteAccountForm".
const authStorageKey = "enciclolixoUser";
const apiBaseUrl = "http://localhost:3000";

const deleteAccountButton = document.getElementById("delete-account");
const deleteAccountForm = document.getElementById("deleteAccountForm");
const settingsMessage = document.getElementById("delete-message");
const photoInput = document.getElementById("photo");
const savePhotoButton = document.getElementById("save-photo");
const profilePreview = document.getElementById("profile-preview");
const photoMessage = document.getElementById("photo-message");

let loggedUser = null;
try {
	loggedUser = JSON.parse(localStorage.getItem(authStorageKey));
} catch {
	localStorage.removeItem(authStorageKey);
}

if (!loggedUser?.id) {
	window.alert("Você precisa estar logado para acessar as configurações.");
	window.location.href = "index.html";
}

function showSettingsMessage(message, isError = false) {
	if (!settingsMessage) {
		return;
	}
	settingsMessage.textContent = message;
	settingsMessage.style.color = isError ? "#b00020" : "inherit";
}

function showPhotoMessage(message, isError = false) {
	if (!photoMessage) {
		return;
	}
	photoMessage.textContent = message;
	photoMessage.style.color = isError ? "#b00020" : "inherit";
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

	const formData = new FormData();
	formData.append("photo", photoInput.files[0]);
	savePhotoButton.disabled = true;
	showPhotoMessage("Enviando foto...");

	try {
		const resposta = await fetch(
			`${apiBaseUrl}/usuarios/${encodeURIComponent(loggedUser.id)}/photo`,
			{ method: "PUT", body: formData },
		);
		const data = await resposta.json();
		if (!resposta.ok) {
			throw new Error(data.error || "Não foi possível salvar a foto.");
		}

		loggedUser.profile_photo = data.profile_photo;
		localStorage.setItem(authStorageKey, JSON.stringify(loggedUser));
		profilePreview.src = data.profile_photo;
		photoInput.value = "";
		showPhotoMessage("Foto atualizada com sucesso.");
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
	//let não precisa de expressão, pose ser declarado como any e não precisa receber null
	let user;
/*Salvar a autênticação no localstorage é apenas provisório, futuramente implementar a utilização de tokens ou cookies na sessão para validar o usuário e manter sua permanência enquanto não faz o logout*/

	try { //Salva a autenticação no localStorage
		user = JSON.parse(localStorage.getItem(authStorageKey));
	} catch {
		localStorage.removeItem(authStorageKey);
	}

	if (!user?.id) {
		showSettingsMessage("Faça login para excluir sua conta.", true);
		return;
	}

	if (!window.confirm("Tem certeza de que deseja excluir sua conta? Essa ação não pode ser desfeita.")) {
		return;
	}

	const gatilho = deleteAccountButton || deleteAccountForm?.querySelector("button[type='submit']");
	if (gatilho) {
		// Desativa o botão para impedir cliques duplicados enquanto a exclusão é processada.
		gatilho.disabled = true; 
	}
	// Informa ao usuário que a solicitação de exclusão da conta está em andamento.
	showSettingsMessage("Excluindo conta...");

	try {
		const resposta = await fetch(`${apiBaseUrl}/usuarios/${encodeURIComponent(user.id)}`, {
			method: "DELETE",
			headers: {
				Accept: "application/json",
			},
		});

		let data = {};
		try {
			data = await resposta.json();
		} catch {
			// A API pode responder sem conteúdo.
		}

		if (!resposta.ok) {
			throw new Error(data.error || "Não foi possível excluir a conta.");
		}

		localStorage.removeItem(authStorageKey);
		showSettingsMessage("Conta excluída com sucesso.");
		window.location.href = "index.html";
	} catch (error) {
		showSettingsMessage( //Erro de instância tratado
			error instanceof Error ? error.message : "Erro de conexão com a API.",
			true,
		);
		if (trigger) {
			trigger.disabled = false;
		}
	}
}

deleteAccountButton?.addEventListener("click", deleteAccount);
deleteAccountForm?.addEventListener("submit", (event) => {
	event.preventDefault();
	deleteAccount();
});
