import Achievement from '../models/achievementModel.js';
import User from '../models/userModel.js';

// @desc    Create a new achievement post
// @route   POST /api/achievements/create
// @access  Private
export const createAchievement = async (req, res) => {
  try {
    const { title, description, achievementType, imageUrl, tags } = req.body;

    if (!title || !description || !achievementType) {
      return res.status(400).json({ message: 'Title, description, and achievement type are required' });
    }

    const user = await User.findById(req.user._id);
    if (!user || !user.collegeName) {
      return res.status(400).json({ message: 'Your profile must have a college name to post achievements' });
    }

    const achievement = await Achievement.create({
      user: req.user._id,
      collegeName: user.collegeName,
      title,
      description,
      achievementType,
      imageUrl: imageUrl || '',
      tags: tags || [],
    });

    // Populate user info before returning
    const populated = await Achievement.findById(achievement._id)
      .populate('user', 'name email rollNumber collegeName');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Create Achievement Error:', error);
    res.status(500).json({ message: 'Server error while creating achievement' });
  }
};

// @desc    Get achievement feed (Global Campus Feed)
// @route   GET /api/achievements/feed
// @access  Private
export const getAchievementFeed = async (req, res) => {
  try {
    // We removed the strict 'collegeName' filter.
    // Now it fetches ALL achievements to create a global social feed!
    const achievements = await Achievement.find({})
      .sort({ createdAt: -1 })
      .populate('user', 'name email rollNumber collegeName')
      .populate('comments.user', 'name');

    res.json(achievements);
  } catch (error) {
    console.error('Get Feed Error:', error);
    res.status(500).json({ message: 'Server error while fetching feed' });
  }
};

// @desc    Like / unlike an achievement
// @route   POST /api/achievements/like
// @access  Private
export const toggleLike = async (req, res) => {
  try {
    const { achievementId } = req.body;

    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = achievement.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      achievement.likes = achievement.likes.filter((id) => id.toString() !== userId);
    } else {
      achievement.likes.push(req.user._id);
    }

    await achievement.save();
    res.json({ likes: achievement.likes });
  } catch (error) {
    console.error('Toggle Like Error:', error);
    res.status(500).json({ message: 'Server error while toggling like' });
  }
};

// @desc    Add a comment to an achievement
// @route   POST /api/achievements/comment
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { achievementId, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    achievement.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await achievement.save();

    // Return updated achievement with populated comments
    const updated = await Achievement.findById(achievementId)
      .populate('user', 'name email rollNumber collegeName')
      .populate('comments.user', 'name');

    res.json(updated);
  } catch (error) {
    console.error('Add Comment Error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
};
