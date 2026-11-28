import { useState, useEffect, useCallback } from 'react';
import type { PostWithReactions } from '../lib/api';
import { fetchPosts, createPost, reactToPost } from '../lib/api';

export function usePosts() {
  const [posts, setPosts] = useState<PostWithReactions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPosts();
      setPosts(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const addPost = useCallback(async (content: string, parentId?: number) => {
    try {
      const newPost = await createPost(content, parentId);
      // Add with zero votes initially
      setPosts(prev => [{ ...newPost, upvotes: 0, downvotes: 0 }, ...prev]);
      return newPost;
    } catch (err) {
      throw err;
    }
  }, []);

  const toggleReaction = useCallback(async (postId: number, type: 'upvote' | 'downvote') => {
    try {
      const response = await reactToPost(postId, type);
      setPosts(prev => prev.map(post => {
        if (post.id !== postId) return post;
        const upvotes = post.upvotes;
        const downvotes = post.downvotes;
        if (response.action === 'added') {
          return { ...post, [type === 'upvote' ? 'upvotes' : 'downvotes']: type === 'upvote' ? upvotes + 1 : downvotes + 1 };
        } else if (response.action === 'removed') {
          return { ...post, [type === 'upvote' ? 'upvotes' : 'downvotes']: type === 'upvote' ? upvotes - 1 : downvotes - 1 };
        } else { // updated
          return {
            ...post,
            upvotes: type === 'upvote' ? upvotes + 1 : upvotes - 1,
            downvotes: type === 'downvote' ? downvotes + 1 : downvotes - 1
          };
        }
      }));
    } catch (err) {
      throw err;
    }
  }, []);

  return { posts, loading, error, loadPosts, addPost, toggleReaction };
}