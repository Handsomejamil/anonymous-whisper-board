import React from 'react';
import type { PostWithReactions } from '../lib/api';

interface PostItemProps {
  post: PostWithReactions;
  onReact: (postId: number, type: 'upvote' | 'downvote') => void;
}

export const PostItem: React.FC<PostItemProps> = ({ post, onReact }) => {
  return (
    <div className="p-4 border-b border-gray-200">
      <p className="text-gray-800 mb-2">{post.content}</p>
      <div className="flex gap-4 items-center">
        <button 
          onClick={() => onReact(post.id, 'upvote')}
          className="text-sm text-green-600 hover:text-green-800"
        >
          Upvote ({post.upvotes})
        </button>
        <button 
          onClick={() => onReact(post.id, 'downvote')}
          className="text-sm text-red-600 hover:text-red-800"
        >
          Downvote ({post.downvotes})
        </button>
        <span className="text-xs text-gray-400">
          {new Date(post.created_at).toLocaleString()}
        </span>
      </div>
    </div>
  );
};
