const Post = require('../models/Post');

// Create a song post
exports.createPost = async (req, res) => {
  try {
    const { song_id, caption, hashtags } = req.body;
    const userId = parseInt(req.user.userId);

    if (!song_id) {
      return res.status(400).json({ error: 'Song ID is required' });
    }

    const post = await Post.create({
      user_id: userId,
      song_id: parseInt(song_id),
      caption,
      hashtags
    });

    // Check if the current user has liked this post
    const hasLiked = post ? await Post.hasLiked(userId, post.id) : false;

    res.status(201).json({
      message: 'Post created successfully',
      post: { ...post, has_liked: hasLiked }
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
};

// Get feed (all posts from all users, newest first - like Facebook)
exports.getFeed = async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    // Get ALL posts from ALL users, ordered by newest first
    const posts = await Post.findAllPublic({ limit, offset });
    const total = await Post.countAll();

    // Get liked status for all posts
    const postIds = posts.map(p => p.id);
    const likedIds = await Post.getUserLikedPostIds(userId, postIds);
    const likedSet = new Set(likedIds);

    const enrichedPosts = posts.map(p => ({
      ...p,
      has_liked: likedSet.has(p.id)
    }));

    res.json({
      posts: enrichedPosts,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
};

// Get public feed (no auth needed)
exports.getPublicFeed = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const hashtag = req.query.hashtag || null;

    const posts = await Post.findAll({ limit, offset, hashtag });

    res.json({
      posts,
      pagination: {
        total: posts.length,
        limit,
        offset,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('Get public feed error:', error);
    res.status(500).json({ error: 'Failed to fetch public feed' });
  }
};

// Get posts by user
exports.getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const currentUserId = req.user?.userId ? parseInt(req.user.userId) : null;

    const posts = await Post.findByUser(parseInt(userId), { limit, offset });
    const total = await Post.countByUser(parseInt(userId));

    // Get liked status if logged in
    let likedSet = new Set();
    if (currentUserId) {
      const postIds = posts.map(p => p.id);
      const likedIds = await Post.getUserLikedPostIds(currentUserId, postIds);
      likedSet = new Set(likedIds);
    }

    const enrichedPosts = posts.map(p => ({
      ...p,
      has_liked: likedSet.has(p.id)
    }));

    res.json({
      posts: enrichedPosts,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ error: 'Failed to fetch user posts' });
  }
};

// Get a single post by ID
exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    let hasLiked = false;
    if (userId) {
      hasLiked = await Post.hasLiked(userId, id);
    }

    res.json({ post: { ...post, has_liked: hasLiked } });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
};

// Delete a post
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await Post.delete(id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
};

// Like/unlike a post (toggle)
exports.toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const hasLiked = await Post.hasLiked(userId, id);
    if (hasLiked) {
      await Post.unlikePost(userId, id);
      res.json({ message: 'Post unliked', liked: false, likes_count: Math.max(0, post.likes_count - 1) });
    } else {
      await Post.likePost(userId, id);
      res.json({ message: 'Post liked', liked: true, likes_count: post.likes_count + 1 });
    }
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
};

// Add comment
exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comment = await Post.addComment(userId, id, content.trim());
    res.status(201).json({ message: 'Comment added', comment });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
};

// Get comments for a post
exports.getComments = async (req, res) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const comments = await Post.getComments(id, { limit, offset });
    res.json({ comments, pagination: { limit, offset, hasMore: comments.length === limit } });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
};

// Edit comment
exports.updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.userId;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const comment = await Post.findCommentById(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    if (comment.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to edit this comment' });
    }

    const updated = await Post.updateComment(commentId, content.trim());
    res.json({ message: 'Comment updated', comment: updated });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Failed to update comment' });
  }
};

// Delete comment
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.userId;

    const comment = await Post.findCommentById(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    if (comment.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }

    await Post.deleteComment(commentId);
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
};

// Share post
exports.sharePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await Post.recordShare(userId, id);
    res.json({ message: 'Share recorded', share_url: `musicplayer://post/${id}` });
  } catch (error) {
    console.error('Share post error:', error);
    res.status(500).json({ error: 'Failed to share post' });
  }
};

// Download song from post
exports.downloadSong = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await Post.recordDownload(userId, post.song_id);
    res.json({
      message: 'Download recorded',
      song_url: post.song_audio,
      song_title: post.song_title,
      song_artist: post.song_artist
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download song' });
  }
};

// Check download status
exports.checkDownload = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const hasDownloaded = await Post.hasDownloaded(userId, post.song_id);
    res.json({ downloaded: hasDownloaded });
  } catch (error) {
    console.error('Check download error:', error);
    res.status(500).json({ error: 'Failed to check download status' });
  }
};
