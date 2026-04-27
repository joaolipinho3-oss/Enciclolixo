const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'data.json');

const defaultData = {
  profile: null,
  likes: {},
  comments: {},
  posts: [
    {
      id: 'post-0',
      author: 'Usuário 1',
      date: 'há 2 horas',
      content: 'Este é o primeiro post da comunidade. Compartilhe suas ideias e experiências!'
    },
    {
      id: 'post-1',
      author: 'Usuário 2',
      date: 'há 4 horas',
      content: 'Adorei conhecer essa comunidade! Estou aprendendo muito com vocês.'
    },
    {
      id: 'post-2',
      author: 'Usuário 3',
      date: 'há 6 horas',
      content: 'Alguém mais tem dúvidas sobre desenvolvimento web? Podemos discutir juntos!'
    }
  ]
};

async function loadData() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    await fs.writeFile(DATA_PATH, JSON.stringify(defaultData, null, 2), 'utf8');
    return { ...defaultData };
  }
}

async function saveData(data) {
  return fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function normalizeData(data) {
  return {
    profile: data.profile || null,
    likes: data.likes || {},
    comments: data.comments || {},
    posts: data.posts || defaultData.posts
  };
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/ping', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/profile', async (req, res) => {
  const data = normalizeData(await loadData());
  return res.json(data.profile || {});
});

app.post('/api/profile', async (req, res) => {
  const profile = req.body;
  if (!profile || !profile.nome || !profile.email) {
    return res.status(400).json({ error: 'Nome e email são obrigatórios.' });
  }

  const data = normalizeData(await loadData());
  data.profile = {
    nome: profile.nome,
    email: profile.email,
    senha: profile.senha || '',
    mensagem: profile.mensagem || '',
    createdAt: new Date().toISOString()
  };

  await saveData(data);
  return res.json(data.profile);
});

app.delete('/api/profile', async (req, res) => {
  const data = normalizeData(await loadData());
  data.profile = null;
  await saveData(data);
  return res.json({ message: 'Perfil removido com sucesso.' });
});

app.get('/api/posts', async (req, res) => {
  const data = normalizeData(await loadData());
  const posts = data.posts.map(post => ({
    ...post,
    likes: data.likes[post.id] ? 1 : 0,
    comments: (data.comments[post.id] || []).length
  }));
  return res.json({ posts });
});

app.get('/api/posts/:id/comments', async (req, res) => {
  const data = normalizeData(await loadData());
  const comments = data.comments[req.params.id] || [];
  return res.json({ comments });
});

app.post('/api/posts/:id/comments', async (req, res) => {
  const comment = req.body.comment;
  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Comentário não pode ficar vazio.' });
  }

  const data = normalizeData(await loadData());
  data.comments[req.params.id] = data.comments[req.params.id] || [];
  data.comments[req.params.id].push(comment.trim());
  await saveData(data);
  return res.json({ comments: data.comments[req.params.id] });
});

app.post('/api/posts/:id/like', async (req, res) => {
  const data = normalizeData(await loadData());
  data.likes[req.params.id] = !data.likes[req.params.id];
  await saveData(data);
  return res.json({ liked: Boolean(data.likes[req.params.id]) });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
