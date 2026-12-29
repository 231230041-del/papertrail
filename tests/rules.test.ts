import { expect, test } from "vitest";
import { addWorkingDays, flag, transition } from "../lib/rules";

const base = { stage: "RECEIVED", heldFrom: null, holdReason: null, service: "FINGERPRINT", neededBy: null };

test("weekends are skipped", () => {
  expect(addWorkingDays("2027-01-08", 1)).toBe("2027-01-11");
  expect(addWorkingDays("2027-01-02", 1)).toBe("2027-01-04");
});
test("late and at risk boundaries", () => {
  expect(flag({ ...base, receivedOn: "2027-01-05" })).toBe("LATE");
  expect(flag({ ...base, receivedOn: "2027-01-06" })).toBe("AT_RISK");
  expect(flag({ ...base, receivedOn: "2027-01-08" })).toBe("AT_RISK");
  expect(flag({ ...base, receivedOn: "2027-01-11" })).toBe("OK");
});
test("hold needs a reason and returns to the same stage", () => {
  expect(() => transition(base, "hold", " ")).toThrow();
  expect(transition(transition(base, "hold", "scan"), "resume").stage).toBe("RECEIVED");
});
test("delivered orders cannot move or be held", () => {
  const done = { ...base, stage: "DELIVERED" };
  expect(() => transition(done, "advance")).toThrow();
  expect(() => transition(done, "hold", "x")).toThrow();
});
