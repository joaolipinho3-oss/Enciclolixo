ALTER TABLE posts
  ADD COLUMN category ENUM('trending', 'cursed', 'classic', 'brainrot')
  NULL DEFAULT NULL;

CREATE INDEX idx_posts_type_category_created
  ON posts (post_type, category, created_at);
