import test from "node:test";
import assert from "node:assert/strict";
import { applyCartChanges } from "../controllers/cartController.js";
test("Guest items merge by product and size without changing other sizes", () => {
  const saved = { shoe: { 7.5: 2, 8: 1 } };
  const merged = applyCartChanges(
    saved,
    [{ itemId: "shoe", size: "7.5", quantity: 1 }],
    true,
  );
  assert.deepEqual(merged, { shoe: { 7.5: 3, 8: 1 } });
  assert.equal(saved.shoe["7.5"], 2);
  assert.deepEqual(
    applyCartChanges(
      merged,
      [{ itemId: "shoe", size: "7.5", quantity: 0 }],
      false,
    ),
    { shoe: { 8: 1 } },
  );
});
test("Invalid bag changes cannot mutate an account", () => {
  for (const quantity of [-1, 1.5, "1"])
    assert.throws(() =>
      applyCartChanges({}, [{ itemId: "shirt", size: "M", quantity }], true),
    );
  assert.throws(() =>
    applyCartChanges(
      {},
      [{ itemId: "__proto__", size: "M", quantity: 1 }],
      true,
    ),
  );
});
