import assert from "node:assert/strict";
import test from "node:test";

test("panel access checks module before user", async () => {
  const { evaluatePanelPageAccess } = await import("../lib/panel/page-access-eval.ts");
  let userCalled = false;
  const out = await evaluatePanelPageAccess("store", {
    isModuleEnabled: async () => false,
    getPanelUser: async () => {
      userCalled = true;
      return { id: "1", role: "admin", email: "a@b.c", displayName: null };
    },
  });
  assert.equal(out.ok, false);
  assert.equal(out.reason, "module_disabled");
  assert.equal(userCalled, false);
});

test("customer portal module before user", async () => {
  const { evaluateCustomerPortalAccess } = await import("../lib/panel/page-access-eval.ts");
  let userCalled = false;
  const out = await evaluateCustomerPortalAccess("customer_portal", {
    isModuleEnabled: async () => true,
    getPanelUser: async () => {
      userCalled = true;
      return null;
    },
  });
  assert.equal(out.ok, false);
  assert.equal(out.reason, "unauthenticated");
  assert.equal(userCalled, true);
});