const syntheticFailure = "synthetic-async-failure";

export function classifySpan(rows, spanName) {
  const bySpan = new Map();
  for (const [index, row] of rows.entries()) {
    const key = typeof row.span_id === "string" ? row.span_id : index;
    const prior = bySpan.get(key) ?? {};
    bySpan.set(key, {
      metrics: { ...prior.metrics, ...row.metrics },
      span_attributes: { ...prior.span_attributes, ...row.span_attributes },
      error: row.error ?? prior.error,
    });
  }

  const matches = [...bySpan.values()].filter(
    (row) => row.span_attributes.name === spanName,
  );
  if (matches.length !== 1) {
    return { ended: false, errorRecorded: false, status: "missing" };
  }

  const { metrics, error } = matches[0];
  const { start, end } = metrics;
  const ended = typeof start === "number" && typeof end === "number" && end >= start;
  const errorRecorded = typeof error === "string" && error.includes(syntheticFailure);
  let status = "open";
  if (ended && errorRecorded) {
    status = "closed_with_error";
  } else if (ended) {
    status = "closed_without_error";
  } else if (errorRecorded) {
    status = "error_without_close";
  }
  return { ended, errorRecorded, status };
}
