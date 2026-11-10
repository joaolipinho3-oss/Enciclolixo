let container = document.getElementById("container");

if (!notification) {
    const notification = document.createElement("div");
    notification.id = "notification";
    notification.setAttribute("aria-live", "polite");
    notification.setAttribute("aria-atomic", "true");
    document.body.appendChild(container);
}

const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.setAttribute("role", type === "error" ? "alert" : "status");
  notification.textContent = message;

  container.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, duration);
