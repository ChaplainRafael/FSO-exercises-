const { describe, test } = require("node:test");
const assert = require("node:assert");
const listHelper = require("../utils/list_helper");

const listWithOneBlog = [
  {
    _id: "1",
    title: "Go To Statement Considered Harmful",
    author: "Edsger W. Dijkstra",
    url: "https://example.com/1",
    likes: 5,
  },
];

const listWithMultipleBlogs = [
  {
    _id: "1",
    title: "Blog One",
    author: "Author A",
    url: "https://example.com/1",
    likes: 5,
  },
  {
    _id: "2",
    title: "Blog Two",
    author: "Author B",
    url: "https://example.com/2",
    likes: 10,
  },
  {
    _id: "3",
    title: "Blog Three",
    author: "Author A",
    url: "https://example.com/3",
    likes: 7,
  },
];

test("dummy returns one", () => {
  assert.strictEqual(listHelper.dummy([]), 1);
});

describe("total likes", () => {
  test("when list has only one blog, equals the likes of that", () => {
    const result = listHelper.totalLikes(listWithOneBlog);
    assert.strictEqual(result, 5);
  });

  test("when list has multiple blogs, calculates the total", () => {
    const result = listHelper.totalLikes(listWithMultipleBlogs);
    assert.strictEqual(result, 22);
  });

  test("when list is empty, returns zero", () => {
    const result = listHelper.totalLikes([]);
    assert.strictEqual(result, 0);
  });
});
describe("favorite blog", () => {
  test("returns the blog with the most likes", () => {
    const result = listHelper.favoriteBlog(listWithMultipleBlogs);

    assert.deepStrictEqual(result, {
      _id: "2",
      title: "Blog Two",
      author: "Author B",
      url: "https://example.com/2",
      likes: 10,
    });
  });

  test("returns null when the list is empty", () => {
    const result = listHelper.favoriteBlog([]);

    assert.strictEqual(result, null);
  });
});
describe("most blogs", () => {
  test("returns the author with the most blogs", () => {
    const result = listHelper.mostBlogs(listWithMultipleBlogs);

    assert.deepStrictEqual(result, {
      author: "Author A",
      blogs: 2,
    });
  });

  test("returns zero blogs when the list is empty", () => {
    const result = listHelper.mostBlogs([]);

    assert.deepStrictEqual(result, {
      author: null,
      blogs: 0,
    });
  });
});
describe("most likes", () => {
  test("returns the author whose blogs have the most likes", () => {
    const result = listHelper.mostLikes(listWithMultipleBlogs);

    assert.deepStrictEqual(result, {
      author: "Author A",
      likes: 12,
    });
  });

  test("returns zero likes when the list is empty", () => {
    const result = listHelper.mostLikes([]);

    assert.deepStrictEqual(result, {
      author: null,
      likes: 0,
    });
  });
});
