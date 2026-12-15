CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(40) NOT NULL,
  email VARCHAR(255) NOT NULL,
  bio VARCHAR(1000) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  profile_photo VARCHAR(255) NULL,
  profile_photo_public_id VARCHAR(255) NULL,
  role ENUM('user', 'moderator', 'root') NOT NULL DEFAULT 'user',
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
);
