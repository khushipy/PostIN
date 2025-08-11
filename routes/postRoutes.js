const express = require('express');
const postController = require('../controllers/postController');
const authController = require('../controllers/authController');

const router = express.Router();

// Public routes - anyone can read posts
router.get('/', postController.getAllPosts);
router.get('/:id', postController.getPost);

// Protected routes
router.use(authController.protect);
router.post('/', postController.createPost);
router.patch('/:id', postController.updatePost);
router.delete('/:id', postController.deletePost);

module.exports = router;
