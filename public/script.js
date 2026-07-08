
// Script para o botão de Curtir
const buttons = document.querySelectorAll('.btn-like');

buttons.forEach(btn => {
    btn.addEventListener('click', toggleLike);
});

function toggleLike() {
    this.classList.toggle('Curtido');
    if (this.classList.contains('Curtido')) {
        this.style.backgroundColor = 'green';
        this.textContent = '✅Curtido';
    } else {
        this.style.backgroundColor = '#3e438b';
        this.textContent = '❤️Curtir';
    }
};

// Script para o botão de Comentar e de Ver comentários
const comments = document.querySelectorAll('.btn-comment');
commentSection = document.querySelectorAll('.comment-section')
commentSection.style.display = 'none';

comments.forEach(btn => {
    btn.addEventListener('click', writeComment);
});

function writeComment() {
    const comment = prompt('Escreva seu comentário até 200 caracteres:');
    if (comment && comment.length <= 200) {
        alert('Comentário adicionado: ' + comment)
        innerHtml += `<p>${comment}</p>`;
    } else if (comment && comment.length > 200) {
        alert('O comentário excede o limite de 200 caracteres.');
    }
};
openCommentSection = document.querySelectorAll('.btn-openComments');

openCommentSection.addEventListener('click', () => {
    commentSection.classList.toggle('hidden');
});

// Script para os cards da Memeflix (index.html)
const cards = document.querySelectorAll('.card');

cards.forEach(card => {
    card.addEventListener('click', () => {
        openCard(card);
    });
});

function openCard(card) {
    if (card.querySelector('video')) {
        window.open(
            card.querySelector('video').src,
            '_blank',
            'width=500,height=400'
        )
    }
    else if ((card.querySelector('img'))) {
        window.open(
            card.querySelector('img').src,
            '_blank',
            'width=500,height=400'
        )
    }
};

// Api Fetch

fetch("/api/posts", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    titulo: "Meu meme",
    descricao: "Muito engraçado"
  })
});