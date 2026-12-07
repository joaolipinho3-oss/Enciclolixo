ALTER TABLE media
  MODIFY status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending';
