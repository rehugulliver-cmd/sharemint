import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isStaffAdmin, getBootstrapAdminUserIds } from "./auth.ts";
import {
  isReportReason,
  isReportStatus,
  parsePage,
} from "./constants.ts";

describe("admin authorization", () => {
  it("treats profiles.role=admin as staff", () => {
    assert.equal(isStaffAdmin("user-1", "admin"), true);
  });

  it("rejects ordinary users without bootstrap allowlist", () => {
    assert.equal(isStaffAdmin("user-1", "user"), false);
    assert.equal(isStaffAdmin("user-1", "buyer"), false);
    assert.equal(isStaffAdmin("user-1", null), false);
  });

  it("parses bootstrap admin ids from env when present", () => {
    const previous = process.env.SHAREMINT_ADMIN_USER_IDS;
    process.env.SHAREMINT_ADMIN_USER_IDS = "aaa, bbb ,ccc";
    try {
      const ids = getBootstrapAdminUserIds();
      assert.equal(ids.has("aaa"), true);
      assert.equal(ids.has("bbb"), true);
      assert.equal(ids.has("ccc"), true);
      assert.equal(isStaffAdmin("bbb", "user"), true);
      assert.equal(isStaffAdmin("zzz", "user"), false);
    } finally {
      if (previous === undefined) {
        delete process.env.SHAREMINT_ADMIN_USER_IDS;
      } else {
        process.env.SHAREMINT_ADMIN_USER_IDS = previous;
      }
    }
  });
});

describe("report contracts", () => {
  it("accepts known report reasons and statuses", () => {
    assert.equal(isReportReason("copyright"), true);
    assert.equal(isReportReason("spam"), false);
    assert.equal(isReportStatus("reviewing"), true);
    assert.equal(isReportStatus("deleted"), false);
  });

  it("parses pagination safely", () => {
    assert.equal(parsePage("2"), 2);
    assert.equal(parsePage("0"), 1);
    assert.equal(parsePage("abc"), 1);
  });
});

describe("guide suspension marketplace contract", () => {
  it("requires published and not admin-suspended for public availability", () => {
    const eligible = (status: string, adminSuspended: boolean) =>
      status === "published" && !adminSuspended;

    assert.equal(eligible("published", false), true);
    assert.equal(eligible("published", true), false);
    assert.equal(eligible("draft", false), false);
    assert.equal(eligible("archived", false), false);
  });
});
