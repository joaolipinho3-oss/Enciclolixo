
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

// Script para o botão de Comentar e de Ver comentários
const comments = document.querySelectorAll('.btn-comment');

comments.forEach(btn => {
    btn.addEventListener('click', writeComment);
});

function writeComment() {
    const comment = prompt('Escreva seu comentário até 200 caracteres:');
    if (comment && comment.length <= 200) {
        alert('Comentário adicionado: ' + comment)
        let commentSection = document.querySelectorAll('.comment-section');
        commentSection.forEach(section => {
            section.innerHTML += `<p>${comment}</p>`;
        });
    } else if (comment && comment.length > 200) {
        alert('O comentário excede o limite de 200 caracteres.');
    }
}
let commentSection = document.querySelectorAll('.comment-section');
commentSection.forEach(btn => {
    btn.addEventListener('click', viewComments);
});

function viewComments() {
    alert('Desculpa está funcionalidade está  em desenvolvimento');
}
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
            'width=800,height=600'
        )
    }
    else if ((card.querySelector('img'))) {
        window.open(
            card.querySelector('img').src,
            '_blank',
            'width=800,height=600'
        )
    }
}


function comment() {
    
}