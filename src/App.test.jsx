import React from "react";
import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import {
  clock,
  initializeTimes,
  updateTimes,
  fetchAPI,
  submitAPI,
  validate,
} from "./api";
window.scrollTo = vi.fn();
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const date = clock().tomorrow;
const valid = {
  name: "Sam",
  email: "sam@example.com",
  guests: "2",
  occasion: "Dinner",
  date,
  time: fetchAPI(date)[0],
};
function open() {
  render(
    <MemoryRouter
      initialEntries={["/booking"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <App />
    </MemoryRouter>,
  );
}
test("initializeTimes returns available dinner slots", () => {
  expect(initializeTimes(date)).toEqual(fetchAPI(date));
  expect(initializeTimes(date).length).toBeGreaterThan(0);
});
test("updateTimes recomputes for the chosen date", () => {
  const next = clock(new Date(Date.now() + 86400000)).tomorrow;
  expect(updateTimes([], { type: "DATE_CHANGED", date: next })).toEqual(
    fetchAPI(next),
  );
});
test("closed service and past dates have no availability", () => {
  expect(
    fetchAPI("2026-06-01", {
      date: "2026-06-01",
      time: "22:00",
      max: "2026-08-01",
    }),
  ).toEqual([]);
  expect(fetchAPI("1990-01-01")).toEqual([]);
});
test("invalid party sizes and email fail", () => {
  for (const guests of ["0", "11", "2.5"])
    expect(validate({ ...valid, guests }, [valid.time]).guests).toBeTruthy();
  expect(validate({ ...valid, email: "bad" }, [valid.time]).email).toBeTruthy();
});
test("native constraints and accessible errors", () => {
  open();
  expect(screen.getByLabelText("Choose date").required).toBe(true);
  expect(screen.getByLabelText("Number of guests").max).toBe("10");
  fireEvent.click(screen.getByText("Make your reservation"));
  expect(screen.getByLabelText("Full name").getAttribute("aria-invalid")).toBe(
    "true",
  );
  expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
});
test("changing date clears stale selection", () => {
  open();
  const time = screen.getByLabelText("Choose time");
  fireEvent.change(time, { target: { value: valid.time } });
  fireEvent.change(screen.getByLabelText("Choose date"), {
    target: { value: clock().max },
  });
  expect(time.value).toBe("");
});
test("successful booking reaches confirmation and blocks duplicates", async () => {
  open();
  for (const [field, value] of [
    ["Choose time", valid.time],
    ["Full name", valid.name],
    ["Email address", valid.email],
  ])
    fireEvent.change(screen.getByLabelText(field), { target: { value } });
  fireEvent.click(screen.getByText("Make your reservation"));
  expect(await screen.findByText("Booking confirmed!")).toBeTruthy();
  expect(fetchAPI(date)).not.toContain(valid.time);
  expect(await submitAPI(valid)).toBe(false);
  expect(JSON.stringify(localStorage)).not.toContain(valid.email);
});
