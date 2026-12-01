import assert from "node:assert/strict";
import test from "node:test";
import { classifySpan } from "./trace-closure.mjs";

const tracedStart = {
  span_id: "synthetic-span-1",
  span_attributes: { name: "async-failure-closed" },
  metrics: { start: 10 },
};
const tracedError = {
  span_id: tracedStart.span_id,
  error: "Error: synthetic-async-failure",
};
const tracedEnd = { span_id: tracedStart.span_id, metrics: { end: 11 } };
const unclosedStart = {
  span_id: "synthetic-span-2",
  span_attributes: { name: "negative-unclosed" },
  metrics: { start: 20 },
};
const endedStart = {
  span_id: "synthetic-span-3",
  span_attributes: { name: "negative-ended-without-error" },
  metrics: { start: 30 },
};
const endedWithoutError = {
  span_id: endedStart.span_id,
  metrics: { end: 31 },
};

test("folds updates for the same span into a closed span with an error", () => {
  assert.deepEqual(
    classifySpan([tracedStart, tracedError, tracedEnd, unclosedStart], "async-failure-closed"),
    { ended: true, errorRecorded: true, status: "closed_with_error" },
  );
});

test("classifies the unclosed negative control as open", () => {
  assert.deepEqual(classifySpan([unclosedStart], "negative-unclosed"), {
    ended: false,
    errorRecorded: false,
    status: "open",
  });
});

test("classifies the closure-only control as closed without an error", () => {
  assert.deepEqual(
    classifySpan([endedStart, endedWithoutError], "negative-ended-without-error"),
    { ended: true, errorRecorded: false, status: "closed_without_error" },
  );
});

test("detects a deliberately unclosed traced case", () => {
  assert.deepEqual(classifySpan([tracedStart], "async-failure-closed"), {
    ended: false,
    errorRecorded: false,
    status: "open",
  });
});

test("keeps error recording distinct from span closure", () => {
  assert.deepEqual(classifySpan([tracedStart, tracedError], "async-failure-closed"), {
    ended: false,
    errorRecorded: true,
    status: "error_without_close",
  });
});

test("requires a unique matching span", () => {
  assert.deepEqual(classifySpan([unclosedStart], "async-failure-closed"), {
    ended: false,
    errorRecorded: false,
    status: "missing",
  });
  const duplicate = { ...tracedStart, span_id: "synthetic-span-4" };
  assert.deepEqual(classifySpan([tracedStart, duplicate], "async-failure-closed"), {
    ended: false,
    errorRecorded: false,
    status: "missing",
  });
});
