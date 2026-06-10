import { describe, it, expect } from "vitest";
import { AuthError, ApiError, NetworkError, RateLimitError, InputError, exitCode } from "../src/errors.js";

describe("AuthError", () => {
  it("has exit code 1", () => {
    const err = new AuthError("nicht eingeloggt");
    expect(err.message).toBe("nicht eingeloggt");
    expect(exitCode(err)).toBe(1);
  });
});

describe("NetworkError", () => {
  it("has exit code 2", () => {
    expect(exitCode(new NetworkError("timeout"))).toBe(2);
  });
});

describe("ApiError", () => {
  it("has exit code 3", () => {
    expect(exitCode(new ApiError("forbidden", "Nicht eingeloggt"))).toBe(3);
  });

  it("stores api error code and msg", () => {
    const err = new ApiError("forbidden", "Nicht eingeloggt");
    expect(err.apiError).toBe("forbidden");
    expect(err.apiMsg).toBe("Nicht eingeloggt");
  });
});

describe("RateLimitError", () => {
  it("has exit code 4", () => {
    expect(exitCode(new RateLimitError("noch 3 uploads"))).toBe(4);
  });
});

describe("InputError", () => {
  it("has exit code 5", () => {
    expect(exitCode(new InputError("itemId muss number sein"))).toBe(5);
  });
});

describe("exitCode unknown", () => {
  it("returns 7 for unrecognized errors", () => {
    expect(exitCode(new Error("was auch immer"))).toBe(7);
  });
});
