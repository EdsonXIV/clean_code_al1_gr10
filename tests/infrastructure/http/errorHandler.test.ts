import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { ConflictError } from "../../../src/domain/errors/ConflictError";
import { NotFoundError } from "../../../src/domain/errors/NotFoundError";
import { EmptyModulePathError } from "../../../src/domain/errors/domainErrors";
import { errorHandler } from "../../../src/infrastructure/http/errorHandler";

class MissingThingError extends NotFoundError {
  constructor() {
    super("Thing not found");
  }
}

class DuplicateThingError extends ConflictError {
  constructor() {
    super("Thing already exists");
  }
}

function appFailingWith(thrownValue: unknown) {
  const app = express();
  app.use(express.json());
  app.post("/failing", async () => {
    throw thrownValue;
  });
  app.use(errorHandler);
  return app;
}

describe("errorHandler", () => {
  it("answers 400 with the message of a validation error", async () => {
    const app = appFailingWith(new EmptyModulePathError());

    const response = await request(app).post("/failing");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Module must not be empty" });
  });

  it("answers 404 with the message of a not found error", async () => {
    const app = appFailingWith(new MissingThingError());

    const response = await request(app).post("/failing");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: "Thing not found" });
  });

  it("answers 409 with the message of a conflict error", async () => {
    const app = appFailingWith(new DuplicateThingError());

    const response = await request(app).post("/failing");

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: "Thing already exists" });
  });

  it("answers 400 when the JSON body cannot be read", async () => {
    const app = appFailingWith(new EmptyModulePathError());

    const response = await request(app)
      .post("/failing")
      .set("Content-Type", "application/json")
      .send("{ not json");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Malformed JSON body" });
  });

  it("answers 500 with a generic message for an unexpected error", async () => {
    const app = appFailingWith(new Error("database password leaked in stack"));

    const response = await request(app).post("/failing");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: "Internal server error" });
  });

  it("answers 500 with a generic message when something other than an error is thrown", async () => {
    const app = appFailingWith("unexpected failure");

    const response = await request(app).post("/failing");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: "Internal server error" });
  });
});
