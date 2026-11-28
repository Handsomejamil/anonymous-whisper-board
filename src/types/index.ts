export interface Post {
  id: number;
  content: string;
  parent_id: number | null;
  created_at: string;
  ip_hash: string;
}

export interface Reaction {
  id: number;
  post_id: number;
  type: 'upvote' | 'downvote';
  ip_hash: string;
  created_at: string;
}
