import type { VercelRequest, VercelResponse } from '@vercel/node';
import pool from './lib/db';
import { getIpHash } from './lib/utils';

export async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { post_id, type } = req.body;

  if (!post_id || !['upvote', 'downvote'].includes(type)) {
    return res.status(400).json({ error: 'Invalid post_id or reaction type' });
  }

  const ipHash = getIpHash(req);

  try {
    // Insert or toggle reaction
    const existing = await pool.query(
      `SELECT id, type FROM reactions WHERE post_id = $1 AND ip_hash = $2`,
      [post_id, ipHash]
    );

    if (existing.rows.length > 0) {
      if (existing.rows[0].type === type) {
        // Toggle off
        await pool.query(`DELETE FROM reactions WHERE id = $1`, [existing.rows[0].id]);
        return res.status(200).json({ action: 'removed' });
      } else {
        // Switch type
        await pool.query(`UPDATE reactions SET type = $1 WHERE id = $2`, [type, existing.rows[0].id]);
        return res.status(200).json({ action: 'updated', type });
      }
    } else {
      // New reaction
      await pool.query(
        `INSERT INTO reactions (post_id, type, ip_hash) VALUES ($1, $2, $3)`,
        [post_id, type, ipHash]
      );
      return res.status(201).json({ action: 'added', type });
    }
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Failed to process reaction' });
  }
}