// Script para o botão de menu
const menuButton = document.getElementById("menuButton");
const sideNav = document.querySelector(".side-nav");

menuButton.addEventListener("click", () => {
  sideNav.classList.toggle("active");
  console.log("Botão de menu clicado");
  document.addEventListener("click", (event) => {
    if (!sideNav.contains(event.target) && event.target !== menuButton) {
      sideNav.classList.remove("active");
    }
  });
});

// Script para o botão de Curtir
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

// Script para o botão de login
const loginButton = document.getElementById("loginButton");
const loginModal = document.getElementById("loginModal");

loginButton.addEventListener("click", () => {
  loginModal.classList.add("Modalactive");
  console.log("Botão de login clicado");
  document.addEventListener("click", (event) => {
    if (!loginModal.contains(event.target) && event.target !== loginButton) {
      loginModal.classList.remove("Modalactive");
    }
  });
});

const closeLoginForm = document.getElementById("closeLoginForm");
closeLoginForm.addEventListener("click", () => {
  loginModal.classList.remove("Modalactive");
  console.log("Botão de fechar login clicado");
});

// Abrir e fechar modais de comentários
const commentButtons = document.querySelectorAll(".btn-openComments");
const modalComments = document.querySelectorAll(".modal-comments");

commentButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    modalComments.forEach((modal, modalIndex) => {
      if (index === modalIndex) {
        modal.classList.add("Modalactive");
      } else {
        modal.classList.remove("Modalactive");
      }
    });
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

// Api Fetch
fetch("/api/posts", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    titulo: "Meu meme",
    descricao: "Muito engraçado",
  }),
});
