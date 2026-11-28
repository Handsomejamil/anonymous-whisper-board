import React, { useState } from 'react';
import type { PostWithReactions } from '../lib/api';
import { PostThread } from './PostThread';
import { usePosts } from '../hooks/usePosts';

interface PostItemProps {
  post: PostWithReactions;
  onReact: (postId: number, type: 'upvote' | 'downvote') => void;
  isReply?: boolean;
}

export const PostItem: React.FC<PostItemProps> = ({ post, onReact, isReply }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const { posts: replies, loading: repliesLoading, addPost: addReply } = usePosts(showReplies ? post.id : undefined);

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    try {
      await addReply(replyContent);
      setReplyContent('');
      setShowReplyForm(false);
      setShowReplies(true);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reply');
    }
  };

  return (
    <div className={`bg-slate-800 border border-slate-700/80 rounded-xl p-5 shadow-lg transition hover:border-slate-600 ${isReply ? 'border-l-4 border-l-purple-500' : ''}`}>
      <p className="text-slate-100 text-base leading-relaxed mb-4 whitespace-pre-wrap break-words">{post.content}</p>
      
      <div className="flex justify-between items-center text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onReact(post.id, 'upvote')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-emerald-950/40 hover:text-emerald-400 border border-slate-700 transition"
          >
            <span>▲</span>
            <span className="font-medium">{post.upvotes}</span>
          </button>
          
          <button
            onClick={() => onReact(post.id, 'downvote')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-rose-950/40 hover:text-rose-400 border border-slate-700 transition"
          >
            <span>▼</span>
            <span className="font-medium">{post.downvotes}</span>
          </button>

          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            💬 Reply
          </button>

          {post.reply_count > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="text-slate-400 hover:text-slate-200 transition"
            >
              {showReplies ? 'Hide' : `View ${post.reply_count} ${post.reply_count === 1 ? 'reply' : 'replies'}`}
            </button>
          )}
        </div>
        <span className="text-slate-500">{timeAgo(post.created_at)}</span>
      </div>

      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Reply anonymously..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            maxLength={500}
          />
          <button type="submit" className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-500 transition">
            Send
          </button>
        </form>
      )}

      {showReplies && (
        <div className="mt-4">
          {repliesLoading ? (
            <div className="text-xs text-slate-500 animate-pulse">Loading replies...</div>
          ) : (
            <PostThread posts={replies} onReact={onReact} />
          )}
        </div>
      )}
    </div>
  );
};
