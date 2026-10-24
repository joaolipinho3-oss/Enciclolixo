class user {
    constructor(id, role, name, email, password, bio) {
        this.id = id;
        this.role = role;
        this.name = name;
        this.email = email;
        this.password = password;
        this.bio = bio;
    }

    getId() {
        return this.id;
    }

    getRole() {
        return this.role;
    }

    getName() {
        return this.name;
    }

    getEmail() {
        return this.email;
    }

    getPassword() {
        return this.password;
    }

    getBio() {
        return this.bio;
    }

    setName(name) {
        this.name = name;
    }

    setRole(role) {
        this.role = role;
    }

    setEmail(email) {
        this.email = email;
    }

    setPassword(password) {
        this.password = password;
    }

    setBio(bio) {
        this.bio = bio;
    }

    validateLogin(email, password) {
        // Implementar futuramente a validação de login, possivelmente consultando um banco de dados ou outro método de autenticação.
        return this.email === email && this.password === password;
    }
}

class moderator extends user {
    constructor(id, role, name, email, password, bio) {
        super(id, role, name, email, password, bio);
    }
    // Métodos específicos para moderadores podem ser adicionados aqui
    deletarPost(postId) {
        // Implementar futuramente a lógica para deletar um post, possivelmente consultando um banco de dados ou outro método de gerenciamento de posts.
        console.log(`Post com ID ${postId} deletado pelo moderador ${this.name}`);
    }
}

class post {
    constructor(id, author, title, content, date) {
        this.id = id;
        this.author = author;
        this.title = title;
        this.content = content;
        this.date = date;
    }

    getId() {
        return this.id;
    }

    getAuthor() {
        return this.author;
    }

    getTitle() {
        return this.title;
    }

    getContent() {
        return this.content;
    }

    getDate() {
        return this.date;
    }

    setAuthor(author) {
        this.author = author;
    }

    setTitle(title) {
        this.title = title;
    }

    setContent(content) {
        this.content = content;
    }

    setDate(date) {
        this.date = date;
    }
}

class comment {
    constructor(id, postId, author, content, date) {
        this.id = id;
        this.postId = postId;
        this.author = author;
        this.content = content;
        this.date = date;
    }

    getId() {
        return this.id;
    }

    getPostId() {
        return this.postId;
    }

    getAuthor() {
        return this.author;
    }

    getContent() {
        return this.content;
    }

    getDate() {
        return this.date;
    }

    setPostId(postId) {
        this.postId = postId;
    }

    setAuthor(author) {
        this.author = author;
    }

    setContent(content) {
        this.content = content;
    }

    setDate(date) {
        this.date = date;
    }
}

class media {
    constructor(id, title, description, filePath, createdAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.filePath = filePath;
        this.createdAt = createdAt;
    }

    getId() {
        return this.id;
    }

    getTitle() {
        return this.title;
    }

    getDescription() {
        return this.description;
    }

    getFilePath() {
        return this.filePath;
    }

    getCreatedAt() {
        return this.createdAt;
    }

    setTitle(title) {
        this.title = title;
    }

    setDescription(description) {
        this.description = description;
    }

    setFilePath(filePath) {
        this.filePath = filePath;
    }

    setCreatedAt(createdAt) {
        this.createdAt = createdAt;
    }
}