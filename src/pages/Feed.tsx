import React, { useState } from 'react';
import { usePosts } from '../hooks/usePosts';
import { PostItem } from '../components/PostItem';

export const Feed: React.FC = () => {
  const { posts, loading, loadingMore, error, hasMore, loadPosts, addPost, toggleReaction } = usePosts();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      setSubmitting(true);
      setFormError(null);
      await addPost(content);
      setContent('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to post');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadMore = () => {
    loadPosts(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Anonymous Whispers
          </h1>
          <p className="text-slate-400 text-sm mt-1">Speak your mind, completely anonymously.</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-xl mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            placeholder="What's your secret?"
            rows={3}
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-3">
            <span className="text-xs text-slate-500">{500 - content.length} chars left</span>
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="px-5 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition shadow-lg"
            >
              {submitting ? 'Posting...' : 'Share Anonymously'}
            </button>
          </div>
          {formError && <p className="text-red-400 text-xs mt-2">{formError}</p>}
        </form>

        {loading ? (
          <div className="text-center py-10 text-slate-400 animate-pulse">Listening to the whispers...</div>
        ) : error ? (
          <div className="bg-red-950/50 border border-red-800 text-red-300 p-4 rounded-xl text-center">
            {error}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 border border-slate-800 rounded-xl">
            <p className="text-slate-400">No whispers yet. Be the first to share!</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {posts.map(post => (
                <PostItem key={post.id} post={post} onReact={toggleReaction} />
              ))}
            </div>
            
            {hasMore && !loadingMore && (
              <button onClick={handleLoadMore} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 text-sm font-medium transition">
                Load more whispers →
              </button>
            )}
            
            {loadingMore && (
              <div className="text-center py-4 text-slate-400 animate-pulse text-sm">Loading more...</div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
