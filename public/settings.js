// Script da página de configurações.
// O botão/formulário deve ter id="deleteAccountButton" ou id="deleteAccountForm".
const authStorageKey = "enciclolixoUser";
const apiBaseUrl = "http://localhost:3000";

const deleteAccountButton = document.getElementById("delete-account");
const deleteAccountForm = document.getElementById("deleteAccountForm");
const settingsMessage = document.getElementById("delete-message");

function showSettingsMessage(message, isError = false) {
	if (!settingsMessage) {
		return;
	}

	settingsMessage.textContent = message;
	settingsMessage.style.color = isError ? "#b00020" : "inherit";
}

async function deleteAccount() {
	let user;

	try {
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

	const trigger = deleteAccountButton || deleteAccountForm?.querySelector("button[type='submit']");
	if (trigger) {
		trigger.disabled = true;
	}
	showSettingsMessage("Excluindo conta...");

	try {
		const response = await fetch(`${apiBaseUrl}/usuarios/${encodeURIComponent(user.id)}`, {
			method: "DELETE",
			headers: {
				Accept: "application/json",
			},
		});

		let data = {};
		try {
			data = await response.json();
		} catch {
			// A API pode responder sem conteúdo.
		}

		if (!response.ok) {
			throw new Error(data.error || "Não foi possível excluir a conta.");
		}

		localStorage.removeItem(authStorageKey);
		showSettingsMessage("Conta excluída com sucesso.");
		window.location.href = "index.html";
	} catch (error) {
		showSettingsMessage(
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
