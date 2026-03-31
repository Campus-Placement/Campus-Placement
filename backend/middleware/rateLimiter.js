const store = new Map();

const chatbotRateLimiter = (maxRequests = 20, windowMs = 60000) => {
  // Cleanup expired entries every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of store) {
      if (now > record.resetTime) store.delete(key);
    }
  }, 300000);

  return (req, res, next) => {
    const userId = req.user ? req.user._id : req.ip;
    const now = Date.now();
    const record = store.get(userId);

    if (!record || now > record.resetTime) {
      store.set(userId, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        message: 'Too many requests. Please wait a minute before trying again.',
      });
    }

    record.count++;
    next();
  };
};

export { chatbotRateLimiter };
