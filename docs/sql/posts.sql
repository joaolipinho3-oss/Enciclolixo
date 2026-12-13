CREATE TABLE posts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  author INT UNSIGNED NOT NULL,
  title VARCHAR(200) NULL,
  content TEXT NOT NULL,
  type VARCHAR(20) NOT NULL DEFAULT 'text',
  post_type ENUM('community', 'catalog') NOT NULL DEFAULT 'community',
  category ENUM('trending', 'cursed', 'classic', 'brainrot') NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_posts_author (author),
  INDEX idx_posts_type_category_created (post_type, category, created_at),
  CONSTRAINT fk_posts_author
    FOREIGN KEY (author) REFERENCES users(id)
    ON DELETE CASCADE
);
