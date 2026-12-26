const { before, after, beforeEach, describe, test } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");

const app = require("../app");
const Blog = require("../models/blog");
const config = require("../utils/config");
const blog = require("../models/blog");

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
      author: "rafael",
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

  test("delete working", async () => {
    const blogsAtStart = await Blog.find({});
    const toBeDeleted = blogsAtStart[0];
    await api.delete(`/api/blogs/${toBeDeleted.id}`).expect(204);

    const blogsAtEnd = await Blog.find({});

    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);

    const titles = blogsAtEnd.map((blog) => blog.title);

    assert(!titles.includes(toBeDeleted.title));
  });

  test("Update working", async () => {
    const blogsAtStart = await Blog.find({});
    const BlogToBeUpdated = blogsAtStart[0];

    const updatedBlog = {
      ...BlogToBeUpdated.toJSON(),
      likes: BlogToBeUpdated.likes + 1,
    };
    const response = await api
      .put(`/api/blogs/${BlogToBeUpdated.id}`)
      .send(updatedBlog)
      .expect(200);

    assert.strictEqual(response.body.likes, BlogToBeUpdated.likes + 1);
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
});
