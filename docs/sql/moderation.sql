ALTER TABLE users
  ADD COLUMN role ENUM('user', 'moderator') NOT NULL DEFAULT 'user'
  AFTER profile_photo;

ALTER TABLE media
  MODIFY status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending';
