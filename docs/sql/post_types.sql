ALTER TABLE posts
  MODIFY title VARCHAR(200) NULL,
  ADD COLUMN post_type ENUM('community', 'catalog')
    NOT NULL DEFAULT 'community' AFTER type;

UPDATE posts
SET post_type = 'catalog',
    title = NULL;
