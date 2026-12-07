export function showNotification(message, status = "info", duration = 3000) {
  let container = document.getElementById("message-container");

  if (!container) {
    container = document.createElement("div");
    container.id = "message-container";
    document.body.appendChild(container);
  }

  const notification = document.createElement("div");
  notification.className = `notification notification-${status}`;
  notification.setAttribute("role", status === "error" ? "alert" : "status");
  notification.textContent = message;
  container.appendChild(notification);

  window.setTimeout(() => {
    notification.remove();
    if (container.childElementCount === 0) {
      container.remove();
    }
  }, duration);
}

export function expiredSectionMessage() {
  let message = "A seção expirou. Por favor, atualize a página.";

  showNotification(message, "error", 5000);
}

let expiredSessionHandled = false;

export function handleExpiredSession({
  message = "Sua sessão expirou. Faça login novamente.",
  redirectTo = null,
  redirectDelay = 2000,
} = {}) {
  if (expiredSessionHandled) {
    return true;
  }

  expiredSessionHandled = true;
  showNotification(message, "error", 5000);

  if (redirectTo) {
    window.setTimeout(() => {
      window.location.href = redirectTo;
    }, redirectDelay);
  }

  return true;
}

export function handleApiSessionError(response) {
  if (response.status !== 401) {
    return false;
  }

  return handleExpiredSession();
}