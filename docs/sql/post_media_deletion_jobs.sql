CREATE TABLE post_media_deletion_jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id INT UNSIGNED NOT NULL,
  public_id VARCHAR(255) NOT NULL,
  resource_type VARCHAR(20) NOT NULL,
  attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
  last_attempt_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_post_media_deletion_jobs_post_id (post_id),
  INDEX idx_post_media_deletion_retry (last_attempt_at, id)
) ENGINE=InnoDB;
