import React from 'react';
import type { PostWithReactions } from '../lib/api';

interface PostItemProps {
  post: PostWithReactions;
  onReact: (postId: number, type: 'upvote' | 'downvote') => void;
}

export const PostItem: React.FC<PostItemProps> = ({ post, onReact }) => {
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="bg-slate-800 border border-slate-700/80 rounded-xl p-5 shadow-lg transition hover:border-slate-600">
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
        </div>
        <span className="text-slate-500">{timeAgo(post.created_at)}</span>
      </div>
    </div>
  );
};
