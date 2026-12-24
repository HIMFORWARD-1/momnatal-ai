import { describe, it, expect } from "vitest";
import { edd, gestation, contactDates, missedContacts, assessRisk, CONTACT_WEEKS } from "./anc";

describe("EDD", () => {
  it("is LMP + 280 days", () => {
    expect(edd("2026-03-01")).toBe("2026-12-06");
  });
  it("handles year rollover and leap years", () => {
    expect(edd("2026-04-01")).toBe("2027-01-06");
    expect(edd("2027-06-01")).toBe("2028-03-07");
  });
});

describe("gestational age", () => {
  it("counts weeks and days from LMP", () => {
    expect(gestation("2026-03-01", "2026-03-23")).toEqual({ weeks: 3, days: 1 });
  });
  it("is 40w0d on the EDD", () => {
    expect(gestation("2026-03-01", "2026-12-06")).toEqual({ weeks: 40, days: 0 });
  });
});

describe("WHO contact schedule", () => {
  it("has 8 contacts at 12, 20, 26, 30, 34, 36, 38, 40 weeks", () => {
    expect(CONTACT_WEEKS).toEqual([12, 20, 26, 30, 34, 36, 38, 40]);
    expect(contactDates("2026-03-01")).toHaveLength(8);
  });
  it("computes the right dates, ascending, ending on the EDD", () => {
    const d = contactDates("2026-03-01");
    expect(d[0]).toBe("2026-05-24");
    expect(d[1]).toBe("2026-07-19");
    expect(d[7]).toBe(edd("2026-03-01"));
    expect([...d].sort()).toEqual(d);
  });
});

describe("missed contacts", () => {
  const lmp = "2026-03-01";
  it("flags overdue contacts that were not done", () => {
    expect(missedContacts(lmp, [0], "2026-08-15")).toEqual([1]);
  });
  it("returns none when all overdue contacts are done", () => {
    expect(missedContacts(lmp, [0, 1], "2026-08-15")).toEqual([]);
  });
  it("respects the 7-day grace period", () => {
    expect(missedContacts(lmp, [0], "2026-07-26")).toEqual([]);
    expect(missedContacts(lmp, [0], "2026-07-27")).toEqual([1]);
  });
  it("does not flag future contacts", () => {
    expect(missedContacts(lmp, [], "2026-03-10")).toEqual([]);
  });
});

describe("risk rules", () => {
  const ok = { bp: "118/76", hb: 11.5, signs: [] as string[] };
  it("is GREEN with normal values", () => {
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: ok }).level).toBe("GREEN");
  });
  it("is GREEN with no visit yet and no age/history factors", () => {
    expect(assessRisk({ age: 25, previousCS: false }).level).toBe("GREEN");
  });
  it("flags BP 140/90 or more as RED", () => {
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, bp: "140/80" } }).level).toBe("RED");
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, bp: "120/90" } }).level).toBe("RED");
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, bp: "139/89" } }).level).toBe("GREEN");
  });
  it("flags Hb below 10 as RED, 10 is fine", () => {
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, hb: 9.9 } }).level).toBe("RED");
    expect(assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, hb: 10 } }).level).toBe("GREEN");
  });
  it("flags any danger sign as RED", () => {
    const r = assessRisk({ age: 25, previousCS: false, lastVisit: { ...ok, signs: ["Severe headache"] } });
    expect(r.level).toBe("RED");
    expect(r.factors).toContain("Severe headache");
  });
  it("treats age under 18 or over 35 as AMBER, boundaries excluded", () => {
    expect(assessRisk({ age: 17, previousCS: false }).level).toBe("AMBER");
    expect(assessRisk({ age: 36, previousCS: false }).level).toBe("AMBER");
    expect(assessRisk({ age: 18, previousCS: false }).level).toBe("GREEN");
    expect(assessRisk({ age: 35, previousCS: false }).level).toBe("GREEN");
  });
  it("treats previous C-section as AMBER", () => {
    const r = assessRisk({ age: 25, previousCS: true });
    expect(r.level).toBe("AMBER");
    expect(r.factors).toContain("Previous C-section");
  });
  it("RED overrides AMBER factors", () => {
    expect(assessRisk({ age: 17, previousCS: true, lastVisit: { ...ok, bp: "150/95" } }).level).toBe("RED");
  });
});
