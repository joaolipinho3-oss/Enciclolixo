ALTER TABLE users
  ADD COLUMN profile_photo_public_id VARCHAR(255) NULL
  AFTER profile_photo;
