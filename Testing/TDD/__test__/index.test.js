const sumUpTo = require("../index");

describe("sum", () => {
  test("calculates the sum from 1 to a positive integer", () => {
    expect(sumUpTo(5)).toBe(15);
    expect(sumUpTo(10)).toBe(55);
    expect(sumUpTo(100)).toBe(5050);
  });

  test("returns 1 when input is 1", () => {
    expect(sumUpTo(1)).toBe(1);
  });

  test("returns 0 when input is 0 or negative", () => {
    expect(sumUpTo(0)).toBe(0);
    expect(sumUpTo(-5)).toBe(0);
  });
});