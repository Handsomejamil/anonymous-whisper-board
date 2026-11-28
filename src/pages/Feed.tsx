import React, { useState } from 'react';
import { usePosts } from '../hooks/usePosts';
import { PostItem } from '../components/PostItem';

export const Feed: React.FC = () => {
  const { posts, loading, error, addPost, toggleReaction } = usePosts();
  const [content, setContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await addPost(content);
    setContent('');
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-6">Anonymous Feed</h1>
      
      <form onSubmit={handleSubmit} className="mb-8">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded mb-2"
          placeholder="What's on your mind?"
          rows={3}
        />
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Post</button>
      </form>

      <div>
        {posts.map(post => (
          <PostItem key={post.id} post={post} onReact={toggleReaction} />
        ))}
      </div>
    </div>
  );
};
