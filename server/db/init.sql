CREATE TABLE IF NOT EXISTS post_views (
  slug  VARCHAR(191) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  views BIGINT UNSIGNED NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS post_view_logs (
  slug      VARCHAR(191) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  visitor   CHAR(64) CHARACTER SET ascii NOT NULL,
  viewed_on DATE NOT NULL,
  PRIMARY KEY (slug, visitor, viewed_on)
);