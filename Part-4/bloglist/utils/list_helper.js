const dummy = (blogs) => {
  void blogs;
  return 1;
};

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0);
};

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null;
  }

  return blogs.reduce((favorite, blog) => {
    return blog.likes > favorite.likes ? blog : favorite;
  });
};

const mostBlogs = (blogs) => {
  const authorCounts = blogs.reduce((counts, blog) => {
    counts[blog.author] = (counts[blog.author] || 0) + 1;
    return counts;
  }, {});

  return Object.entries(authorCounts).reduce(
    (maximum, [author, count]) => {
      return count > maximum.blogs ? { author, blogs: count } : maximum;
    },
    { author: null, blogs: 0 },
  );
};

const mostLikes = (blogs) => {
  const authorLikes = blogs.reduce((totals, blog) => {
    totals[blog.author] = (totals[blog.author] || 0) + blog.likes;
    return totals;
  }, {});

  return Object.entries(authorLikes).reduce(
    (maximum, [author, likes]) => {
      return likes > maximum.likes ? { author, likes } : maximum;
    },
    { author: null, likes: 0 },
  );
};

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
};
