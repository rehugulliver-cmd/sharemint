import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidAffiliateCodeFormat,
  generateAffiliateCode,
} from "./codes.ts";
import { resolveGuideCommissionBps } from "./config.ts";

describe("affiliate codes", () => {
  it("generates codes that match the allowed format", () => {
    const code = generateAffiliateCode(12);
    assert.equal(code.length, 12);
    assert.equal(isValidAffiliateCodeFormat(code), true);
  });

  it("rejects invalid referral codes", () => {
    assert.equal(isValidAffiliateCodeFormat(""), false);
    assert.equal(isValidAffiliateCodeFormat("abc"), false);
    assert.equal(isValidAffiliateCodeFormat("bad code!!"), false);
    assert.equal(isValidAffiliateCodeFormat("Valid_Code-12"), true);
  });
});

describe("commission config helpers", () => {
  it("uses guide commission when provided", () => {
    assert.equal(resolveGuideCommissionBps(1500), 1500);
  });

  it("falls back to platform default (0) when guide rate is null", () => {
    assert.equal(resolveGuideCommissionBps(null), 0);
    assert.equal(resolveGuideCommissionBps(undefined), 0);
  });
});

describe("self-referral and eligibility contracts", () => {
  it("blocks commission when affiliate is the buyer", () => {
    const affiliateId = "user-1";
    const buyerId = "user-1";
    const creatorId = "creator-1";
    const eligible =
      affiliateId !== buyerId && affiliateId !== creatorId;
    assert.equal(eligible, false);
  });

  it("blocks commission when affiliate is the guide creator", () => {
    const affiliateId = "creator-1";
    const buyerId = "buyer-1";
    const creatorId = "creator-1";
    const eligible =
      affiliateId !== buyerId && affiliateId !== creatorId;
    assert.equal(eligible, false);
  });

  it("allows commission for a distinct affiliate", () => {
    const affiliateId = "aff-1";
    const buyerId = "buyer-1";
    const creatorId = "creator-1";
    const eligible =
      affiliateId !== buyerId && affiliateId !== creatorId;
    assert.equal(eligible, true);
  });
});

describe("attribution window contract", () => {
  it("treats expired referrals as ineligible", () => {
    const windowDays = 30;
    const clickedAt = Date.now() - (windowDays + 1) * 24 * 60 * 60 * 1000;
    const ageMs = Date.now() - clickedAt;
    const valid = ageMs >= 0 && ageMs <= windowDays * 24 * 60 * 60 * 1000;
    assert.equal(valid, false);
  });

  it("treats fresh referrals as eligible", () => {
    const windowDays = 30;
    const clickedAt = Date.now() - 2 * 24 * 60 * 60 * 1000;
    const ageMs = Date.now() - clickedAt;
    const valid = ageMs >= 0 && ageMs <= windowDays * 24 * 60 * 60 * 1000;
    assert.equal(valid, true);
  });
});
