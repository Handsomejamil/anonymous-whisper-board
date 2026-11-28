import type { VercelRequest, VercelResponse } from '@vercel/node';
import pool from './lib/db';
import { getIpHash } from './lib/utils';

export async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      // Get main posts along with reaction counts
      const result = await pool.query(`
        SELECT 
          p.id, 
          p.content, 
          p.parent_id, 
          p.created_at,
          COUNT(CASE WHEN r.type = 'upvote' THEN 1 END)::int AS upvotes,
          COUNT(CASE WHEN r.type = 'downvote' THEN 1 END)::int AS downvotes
        FROM posts p
        LEFT JOIN reactions r ON p.id = r.post_id
        GROUP BY p.id
        ORDER BY p.created_at DESC
      `);

      return res.status(200).json(result.rows);
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to fetch posts' });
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

    const ipHash = getIpHash(req);

    try {
      // Basic rate limiting check (e.g. max 5 posts per 1 minute)
      const rateLimitCheck = await pool.query(
        `SELECT post_count, window_start FROM rate_limits WHERE ip_hash = $1`,
        [ipHash]
      );

      const now = new Date();
      if (rateLimitCheck.rows.length > 0) {
        const record = rateLimitCheck.rows[0];
        const windowStart = new Date(record.window_start);
        const diffInSeconds = (now.getTime() - windowStart.getTime()) / 1000;

        if (diffInSeconds < 60) {
          if (record.post_count >= 5) {
            return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before posting again.' });
          }
          // Increment count
          await pool.query(
            `UPDATE rate_limits SET post_count = post_count + 1 WHERE ip_hash = $1`,
            [ipHash]
          );
        } else {
          // Reset window
          await pool.query(
            `UPDATE rate_limits SET post_count = 1, window_start = $1 WHERE ip_hash = $2`,
            [now, ipHash]
          );
        }
      } else {
        // Create rate limit record
        await pool.query(
          `INSERT INTO rate_limits (ip_hash, post_count, reaction_count, window_start) VALUES ($1, 1, 0, $2)`,
          [ipHash, now]
        );
      }

      // Insert post
      const insertResult = await pool.query(
        `INSERT INTO posts (content, parent_id, ip_hash) VALUES ($1, $2, $3) RETURNING id, content, parent_id, created_at`,
        [content.trim(), parent_id || null, ipHash]
      );

      return res.status(201).json(insertResult.rows[0]);
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to create post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
