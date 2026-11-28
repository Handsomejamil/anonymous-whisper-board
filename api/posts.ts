import type { VercelRequest, VercelResponse } from '@vercel/node';
import pool from './lib/db';
import { getIpHash } from './lib/utils';

// Basic profanity filter
const BANNED_WORDS = ['badword1', 'badword2', 'nazi', 'slur1', 'slur2'];

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BANNED_WORDS.some(word => lower.includes(word));
}

export async function handler(req: VercelRequest, res: VercelResponse) {
  const ipHash = getIpHash(req);

  if (req.method === 'GET') {
    const { offset = 0, limit = 20 } = req.query;
    const pageLimit = Math.min(Number(limit), 50);
    const pageOffset = Number(offset);

    try {
      // Get root posts with reaction counts, paginated
      const result = await pool.query(`
        SELECT 
          p.id, 
          p.content, 
          p.parent_id, 
          p.created_at,
          COUNT(CASE WHEN r.type = 'upvote' THEN 1 END)::int AS upvotes,
          COUNT(CASE WHEN r.type = 'downvote' THEN 1 END)::int AS downvotes,
          (SELECT COUNT(*)::int FROM posts p2 WHERE p2.parent_id = p.id) AS reply_count
        FROM posts p
        LEFT JOIN reactions r ON p.id = r.post_id
        WHERE p.parent_id IS NULL
        GROUP BY p.id
        ORDER BY p.created_at DESC
        LIMIT $1 OFFSET $2
      `, [pageLimit, pageOffset]);

      return res.status(200).json(result.rows);
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to fetch posts. Is the database initialized?' });
    }
  }

  if (req.method === 'POST') {
    const { content, parent_id } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }

    if (content.length > 500) {
      return res.status(400).json({ error: 'Content exceeds 500 characters limit' });
    }

    if (containsProfanity(content)) {
      return res.status(400).json({ error: 'Content contains inappropriate language' });
    }

    try {
      // Rate limiting: max 5 posts per minute
      const now = new Date();
      const rateLimitCheck = await pool.query(
        `SELECT post_count, window_start FROM rate_limits WHERE ip_hash = $1`,
        [ipHash]
      );

      if (rateLimitCheck.rows.length > 0) {
        const record = rateLimitCheck.rows[0];
        const windowStart = new Date(record.window_start);
        const diffInSeconds = (now.getTime() - windowStart.getTime()) / 1000;

        if (diffInSeconds < 60) {
          if (record.post_count >= 5) {
            return res.status(429).json({ error: 'Too many posts. Please wait a minute.' });
          }
          await pool.query(
            `UPDATE rate_limits SET post_count = post_count + 1 WHERE ip_hash = $1`,
            [ipHash]
          );
        } else {
          await pool.query(
            `UPDATE rate_limits SET post_count = 1, window_start = $1 WHERE ip_hash = $2`,
            [now, ipHash]
          );
        }
      } else {
        await pool.query(
          `INSERT INTO rate_limits (ip_hash, post_count, window_start) VALUES ($1, 1, $2)`,
          [ipHash, now]
        );
      }

      // Insert post
      const insertResult = await pool.query(
        `INSERT INTO posts (content, parent_id, ip_hash) VALUES ($1, $2, $3) RETURNING id, content, parent_id, created_at`,
        [content.trim(), parent_id || null, ipHash]
      );

      return res.status(201).json({ ...insertResult.rows[0], upvotes: 0, downvotes: 0, reply_count: 0 });
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to create post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
