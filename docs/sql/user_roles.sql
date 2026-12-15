ALTER TABLE users
  MODIFY COLUMN role ENUM('user', 'moderator', 'root')
  NOT NULL DEFAULT 'user';
