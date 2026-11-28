-- Posts table
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    parent_id INTEGER REFERENCES posts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_hash TEXT NOT NULL
);

-- Reactions table
CREATE TABLE reactions (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL REFERENCES posts(id),
    type VARCHAR(10) NOT NULL CHECK (type IN ('upvote', 'downvote')),
    ip_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, ip_hash, type)
);

-- Rate limits table
CREATE TABLE rate_limits (
    ip_hash TEXT PRIMARY KEY,
    post_count INTEGER DEFAULT 0,
    reaction_count INTEGER DEFAULT 0,
    window_start TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
