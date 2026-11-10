let notification = document.getElementById("notification");

if (!notification) {
    const notification = document.createElement("div");
    notification.id = "notification";
    notification.setAttribute("aria-live", "polite");
    notification.setAttribute("aria-atomic", "true");
    document.body.appendChild(notification);
}