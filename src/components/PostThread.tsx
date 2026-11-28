import React from 'react';
import type { PostWithReactions } from '../lib/api';
import { PostItem } from './PostItem';

interface PostThreadProps {
  posts: PostWithReactions[];
  onReact: (postId: number, type: 'upvote' | 'downvote') => void;
}

export const PostThread: React.FC<PostThreadProps> = ({ posts, onReact }) => {
  return (
    <div className="flex flex-col gap-4 px-4 pt-2 border-l-2 border-slate-700 ml-2">
      {posts.map(post => (
        <PostItem key={post.id} post={post} onReact={onReact} isReply />
      ))}
    </div>
  );
};
