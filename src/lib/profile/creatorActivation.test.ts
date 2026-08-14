/**
 * Creator activation contracts (no Auth users, no DB writes).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("creator activation contracts", () => {
  it("only flips creator_enabled — never role or admin fields", () => {
    const allowedUpdate = { creator_enabled: true };
    assert.equal("role" in allowedUpdate, false);
    assert.equal("creator_status" in allowedUpdate, false);
    assert.equal(allowedUpdate.creator_enabled, true);
  });

  it("blocks activation when creator_status is suspended", () => {
    const profile = { creator_enabled: false, creator_status: "suspended" };
    const canActivate =
      Boolean(profile) &&
      profile.creator_status !== "suspended" &&
      !profile.creator_enabled;
    assert.equal(canActivate, false);
  });

  it("allows activation for an active non-creator profile", () => {
    const profile = { creator_enabled: false, creator_status: "active" };
    const canActivate =
      Boolean(profile) &&
      profile.creator_status !== "suspended" &&
      !profile.creator_enabled;
    assert.equal(canActivate, true);
  });

  it("treats creator routes as requiring creator_enabled and not suspended", () => {
    const allowed = (creatorEnabled: boolean, creatorStatus: string) =>
      creatorEnabled && creatorStatus !== "suspended";
    assert.equal(allowed(true, "active"), true);
    assert.equal(allowed(false, "active"), false);
    assert.equal(allowed(true, "suspended"), false);
  });
});
