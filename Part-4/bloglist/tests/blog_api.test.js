const { before, after, beforeEach, describe, test } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const jwt = require("jsonwebtoken");

const config = require("../utils/config");
const app = require("../app");
const Blog = require("../models/blog");
const User = require("../models/user");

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

after(async () => {
  await mongoose.connection.close();
});

describe("when there are initially some blogs saved", () => {
  let testUser;
  let token;

  beforeEach(async () => {
    await Blog.deleteMany({});
    await User.deleteMany({});

    testUser = await User.create({
      username: "testuser",
      name: "Test User",
      passwordHash: "test-password-hash",
    });

    token = jwt.sign(
      {
        username: testUser.username,
        id: testUser._id,
      },
      process.env.SECRET,
    );

    await Blog.insertMany(
      initialBlogs.map((blog) => ({
        ...blog,
        user: testUser._id,
      })),
    );
  });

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
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201);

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

    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201);

    assert.strictEqual(response.body.likes, 0);
  });

  test("blog without title is not saved", async () => {
    const newBlog = {
      author: "Rafael",
      likes: 5,
      url: "https://example.com/no-title",
    };

    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(400);

    const blogsAtEnd = await Blog.find({});
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length);
  });

  test("blog without url is not saved", async () => {
    const newBlog = {
      title: "Blog without URL",
      author: "Rafael",
      likes: 5,
    };

    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(400);

    const blogsAtEnd = await Blog.find({});
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length);
  });

  test("a blog can be deleted", async () => {
    const blogsAtStart = await Blog.find({});
    const toBeDeleted = blogsAtStart[0];

    await api
      .delete(`/api/blogs/${toBeDeleted.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    const blogsAtEnd = await Blog.find({});

    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);

    const ids = blogsAtEnd.map((blog) => blog.id);
    assert(!ids.includes(toBeDeleted.id));
  });

  test("a blog can be updated", async () => {
    const blogsAtStart = await Blog.find({});
    const blogToBeUpdated = blogsAtStart[0];

    const updatedBlog = {
      ...blogToBeUpdated.toJSON(),
      likes: blogToBeUpdated.likes + 1,
    };

    const response = await api
      .put(`/api/blogs/${blogToBeUpdated.id}`)
      .send(updatedBlog)
      .expect(200);

    assert.strictEqual(response.body.likes, blogToBeUpdated.likes + 1);
  });

  test("creating a blog fails without a token", async () => {
    const newBlog = {
      title: "Unauthorized blog",
      author: "Unknown",
      url: "https://example.com",
      likes: 5,
    };

    await api.post("/api/blogs").send(newBlog).expect(401);

    const blogsAtEnd = await Blog.find({});
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length);
  });

  test("a user cannot delete another users blog", async () => {
    const anotherUser = await User.create({
      username: "anotheruser",
      name: "Another User",
      passwordHash: "another-password-hash",
    });

    const blog = await Blog.create({
      title: "Someone elses blog",
      author: "Another User",
      url: "https://example.com",
      likes: 5,
      user: anotherUser._id,
    });

    await api
      .delete(`/api/blogs/${blog.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(403);

    const blogAfterRequest = await Blog.findById(blog.id);
    assert(blogAfterRequest);
  });

  test("a user can delete their own blog", async () => {
    const blog = await Blog.create({
      title: "My blog",
      author: "Test User",
      url: "https://example.com",
      likes: 5,
      user: testUser._id,
    });

    await api
      .delete(`/api/blogs/${blog.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    const blogAfterRequest = await Blog.findById(blog.id);
    assert.strictEqual(blogAfterRequest, null);
  });
});

describe("user creation", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  test("a valid user can be created", async () => {
    const newUser = {
      username: "testuser",
      name: "Test User",
      password: "secret123",
    };

    await api.post("/api/users").send(newUser).expect(201);

    const usersAtEnd = await User.find({});

    assert.strictEqual(usersAtEnd.length, 1);
    assert.strictEqual(usersAtEnd[0].username, newUser.username);
    assert.notStrictEqual(usersAtEnd[0].passwordHash, newUser.password);
  });

  test("user creation fails with a short username", async () => {
    const newUser = {
      username: "ab",
      password: "secret123",
    };

    await api.post("/api/users").send(newUser).expect(400);

    const usersAtEnd = await User.find({});
    assert.strictEqual(usersAtEnd.length, 0);
  });

  test("user creation fails with a short password", async () => {
    const newUser = {
      username: "testuser",
      password: "ab",
    };

    await api.post("/api/users").send(newUser).expect(400);

    const usersAtEnd = await User.find({});
    assert.strictEqual(usersAtEnd.length, 0);
  });

  test("user creation fails without a password", async () => {
    await api.post("/api/users").send({ username: "testuser" }).expect(400);

    const usersAtEnd = await User.find({});
    assert.strictEqual(usersAtEnd.length, 0);
  });

  test("user creation fails with a duplicate username", async () => {
    const newUser = {
      username: "testuser",
      password: "secret123",
    };

    await api.post("/api/users").send(newUser).expect(201);
    await api.post("/api/users").send(newUser).expect(400);

    const usersAtEnd = await User.find({});
    assert.strictEqual(usersAtEnd.length, 1);
  });
});
