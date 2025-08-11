const Post = require('../models/post');

// Get all posts
exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('author', 'username').sort('-createdAt');
    
    res.status(200).json({
      status: 'success',
      results: posts.length,
      posts
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Error fetching posts'
    });
  }
};

// Get single post
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      post
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Error fetching post'
    });
  }
};

// Create new post
exports.createPost = async (req, res) => {
  try {
    // Set the author to the logged in user
    req.body.author = req.user.id;
    
    const post = await Post.create(req.body);
    
    res.status(201).json({
      status: 'success',
      post
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Error creating post'
    });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    // 1) Find the post
    let post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }
    
    // 2) Check if the user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to update this post'
      });
    }
    
    // 3) Update the post
    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      status: 'success',
      post
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Error updating post'
    });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    // 1) Find the post
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }
    
    // 2) Check if the user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this post'
      });
    }
    
    // 3) Delete the post
    await Post.findByIdAndDelete(req.params.id);
    
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Error deleting post'
    });
  }
};
