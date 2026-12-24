const { before, after, beforeEach, describe, test } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");

const app = require("../app");
const Blog = require("../models/blog");
const config = require("../utils/config");

const api = supertest(app);

const initialBlogs = [
  {
    title: "Blog One",
    author: "Author A",
    url: "https://example.com/1",
    likes: 5,
  },
  {
    title: "Blog Two",
    author: "Author B",
    url: "https://example.com/2",
    likes: 10,
  },
];

before(async () => {
  await mongoose.connect(config.TEST_MONGODB_URI, { family: 4 });
});

beforeEach(async () => {
  await Blog.deleteMany({});
  await Blog.insertMany(initialBlogs);
});

after(async () => {
  await mongoose.connection.close();
});

describe("when there are initially some blogs saved", () => {
  test("blogs are returned as JSON", async () => {
    await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);
  });

  test("all blogs are returned", async () => {
    const response = await api.get("/api/blogs");

    assert.strictEqual(response.body.length, initialBlogs.length);
  });
  test("blogs have an id property", async () => {
    const response = await api.get("/api/blogs");

    response.body.forEach((blog) => {
      assert.ok(blog.id);
      assert.strictEqual(blog._id, undefined);
    });
  });
  test("a valid blog can be added", async () => {
    const newBlog = {
      title: "Testing with SuperTest",
      author: "Rafael",
      url: "https://example.com/testing",
      likes: 25,
    };

    await api
      .post("/api/blogs")
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    const response = await api.get("/api/blogs");

    const titles = response.body.map((blog) => blog.title);

    assert.strictEqual(response.body.length, initialBlogs.length + 1);
    assert(titles.includes("Testing with SuperTest"));
  });
  test("if likes is missing, it defaults to zero", async () => {
    const newBlog = {
      title: "Blog without likes",
      author: "Rafael",
      url: "https://example.com/no-likes",
    };

    const response = await api.post("/api/blogs").send(newBlog).expect(201);

    assert.strictEqual(response.body.likes, 0);
  });
  test("blog without title is not saved", async () => {
    const newBlog = {
      author: "Rafael",
      url: "https://example.com/no-title",
      likes: 5,
    };

    await api.post("/api/blogs").send(newBlog).expect(400);

    const response = await api.get("/api/blogs");

    assert.strictEqual(response.body.length, initialBlogs.length);
  });

  test("blog without url is not saved", async () => {
    const newBlog = {
      title: "Blog without URL",
      author: "Rafael",
      likes: 5,
    };

    await api.post("/api/blogs").send(newBlog).expect(400);

    const response = await api.get("/api/blogs");

    assert.strictEqual(response.body.length, initialBlogs.length);
  });
});
