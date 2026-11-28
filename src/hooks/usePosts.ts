import { useState, useEffect, useCallback } from 'react';
import type { PostWithReactions } from '../lib/api';
import { fetchPosts, createPost, reactToPost } from '../lib/api';

export function usePosts(parentId?: number) {
  const [posts, setPosts] = useState<PostWithReactions[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;

  const loadPosts = useCallback(async (reset = true, parentId = undefined) => {
    try {
      setLoading(true);
      const offset = reset ? 0 : posts.length;
      const data = await fetchPosts(offset, PAGE_SIZE, parentId);

      if (reset) {
        setPosts(data);
      } else {
        setPosts(prev => [...prev, ...data]);
      }

      setHasMore(data.length === PAGE_SIZE);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [posts.length, hasMore]);

  useEffect(() => {
    loadPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentId]);

  const addPost = useCallback(async (content: string, parentId?: number) => {
    try {
      const newPost = await createPost(content, parentId);
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      throw err;
    }
  }, [parentId]);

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

  return { posts, loading, loadingMore, error, hasMore, loadPosts, addPost, toggleReaction };
}