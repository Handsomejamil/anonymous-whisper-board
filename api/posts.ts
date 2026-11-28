import type { VercelRequest, VercelResponse } from '@vercel/node';
import pool from './lib/db';
import { getIpHash } from './lib/utils';

export async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    try {
      // Check if tables exist first
      const checkTable = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'posts'
        );
      `);

      if (!checkTable.rows[0].exists) {
        return res.status(200).json([]);
      }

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
      // Return empty array gracefully during local setup if DB isn't connected yet
      return res.status(200).json([]);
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
      // Insert post
      const insertResult = await pool.query(
        `INSERT INTO posts (content, parent_id, ip_hash) VALUES ($1, $2, $3) RETURNING id, content, parent_id, created_at`,
        [content.trim(), parent_id || null, ipHash]
      );

      return res.status(201).json({ ...insertResult.rows[0], upvotes: 0, downvotes: 0 });
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to create post' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
