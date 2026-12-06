import { createHash } from 'node:crypto';
import express, { type RequestHandler } from 'express';
import cors from 'cors';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

// 게시글 frontmatter의 slug 형식만 허용합니다.
const SLUG = /^[A-Za-z0-9_-]{1,191}$/;

type SlugParams = { slug: string };

// IP 원문 대신 해시를 저장합니다.
const visitorHash = (ip: string) =>
  createHash('sha256').update(ip).digest('hex');

export function createApp(
  db: Pool,
  { origins = [] }: { origins?: string[] } = {},
) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '1kb' }));

  async function getViews(slug: string): Promise<number> {
    const [rows] = await db.execute<RowDataPacket[]>(
      'SELECT views FROM post_views WHERE slug = ?',
      [slug],
    );
    return Number(rows[0]?.views ?? 0);
  }

  // 같은 방문자가 같은 글을 오늘 처음 본 경우에만 조회수를 올립니다.
  async function countView(slug: string, visitor: string): Promise<void> {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      // 이미 기록이 있으면 IGNORE되어 affectedRows가 0입니다.
      const [log] = await conn.execute<ResultSetHeader>(
        'INSERT IGNORE INTO post_view_logs (slug, visitor, viewed_on) VALUES (?, ?, CURRENT_DATE)',
        [slug, visitor],
      );
      if (log.affectedRows === 1) {
        await conn.execute(
          'INSERT INTO post_views (slug, views) VALUES (?, 1) ON DUPLICATE KEY UPDATE views = views + 1',
          [slug],
        );
      }
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  const checkSlug: RequestHandler<SlugParams> = (req, res, next) => {
    if (!SLUG.test(req.params.slug)) {
      res.status(400).json({ error: 'invalid slug' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 조회수 보기
  app.get('/api/views/:slug', checkSlug, async (req, res) => {
    res.json({ views: await getViews(req.params.slug) });
  });

  // 조회수 올리기
  app.post('/api/views/:slug', checkSlug, async (req, res) => {
    await countView(req.params.slug, visitorHash(req.ip ?? ''));
    res.json({ views: await getViews(req.params.slug) });
  });

  return app;
}
