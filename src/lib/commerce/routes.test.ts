import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidInternalRoute } from "../routes.ts";

describe("download route allowlist", () => {
  it("allows authenticated download API paths", () => {
    assert.equal(
      isValidInternalRoute("/api/guides/11111111-1111-1111-1111-111111111111/download"),
      true,
    );
  });

  it("rejects arbitrary API paths", () => {
    assert.equal(isValidInternalRoute("/api/checkout"), false);
    assert.equal(isValidInternalRoute("/api/guides/x/download/extra"), false);
  });

  it("allows checkout review slug paths for login next", () => {
    assert.equal(isValidInternalRoute("/checkout/leadership-playbook"), true);
    assert.equal(isValidInternalRoute("/checkout/success"), true);
    assert.equal(isValidInternalRoute("/checkout/cancel"), true);
  });
});
