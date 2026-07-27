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
}

// Abrir e fechar modais de comentários usando command="open-modal" e command="close-modal"
const openComments = document.querySelectorAll('.btn-openComments');

const btnWriteComment = document.querySelectorAll('.btn-comment');

function writeComment() {
    const commentSection = document.getElementById(`comment-section`);
    
}

btnWriteComment.forEach(btn => {
    btn.addEventListener('click', () => {
    const postId = btn.getAttribute('data-post-id');
    const commentSection = document.getElementById(`comment-section-${postId}`);
    const comment = commentSection.createElement('textarea');
    comment.placeholder = 'Escreva seu comentário...';
    commentSection.appendChild(comment);
    });
});

openComments.forEach(btn => {
    btn.addEventListener('click', () => {
        const postId = btn.getAttribute('data-post-id');
        createCommentSection(postId);
    });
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
        );
    } else if (card.querySelector('img')) {
        window.open(
            card.querySelector('img').src,
            '_blank',
            'width=500,height=400'
        );
    }
}

// Api Fetch
fetch('/api/posts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    titulo: 'Meu meme',
    descricao: 'Muito engraçado'
  })
});