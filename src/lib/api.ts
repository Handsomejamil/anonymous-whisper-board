import type { Post } from '../types';

export interface PostWithReactions extends Post {
  upvotes: number;
  downvotes: number;
  reply_count: number;
}

export interface ReactionResponse {
  action: 'added' | 'removed' | 'updated';
  type: 'upvote' | 'downvote';
}

const API_BASE = '/api';

export async function fetchPosts(offset = 0, limit = 20, parentId?: number): Promise<PostWithReactions[]> {
  const url = new URL(`${window.location.origin}${API_BASE}/posts`);
  url.searchParams.append('offset', offset.toString());
  url.searchParams.append('limit', limit.toString());
  if (parentId) url.searchParams.append('parent_id', parentId.toString());

  const response = await fetch(url.toString());
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch posts');
  }
  return response.json();
}

export async function createPost(content: string, parentId?: number): Promise<PostWithReactions> {
  const response = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, parent_id: parentId }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create post');
  }
  return response.json();
}

export async function reactToPost(postId: number, type: 'upvote' | 'downvote'): Promise<ReactionResponse> {
  const response = await fetch(`${API_BASE}/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ post_id: postId, type }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to react');
  }
  return response.json();
}
