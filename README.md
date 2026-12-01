# Braintrust trace closure study

A small offline study of three outcomes from an asynchronous failure in a trace span. The original experiment exercised Braintrust's real `Logger.traced` callback and read the resulting rows from the SDK's in-memory exporter.

| Case | Span ended | Error recorded | Classification |
| --- | --- | --- | --- |
| The traced callback rejected | Yes | Yes | `closed_with_error` |
| The caller omitted span closure | No | No | `open` |
| The caller ended the span without recording the error | Yes | No | `closed_without_error` |

In the original traced case, the same Error propagated to the caller. A deliberate unclosed variant of that case caused the original checker to report a mismatch.

## Run the fixture checks

Run the fixture checks with Node.js 20 or newer.

```sh
node --test trace-closure.test.mjs
```

The tests use fixed representative rows reconstructed from the three historical classifications. The timestamps and row identifiers are illustrative. The tests exercise row merging, span closure and error classification using Node's built-in test runner. SDK execution is documented as a historical observation.

## SDK reference and attribution

The original experiment used the JavaScript SDK source at commit `5286934ed8697901e8fd2b86061036529fde2758`, whose workspace package identifies itself as `braintrust` 3.42.0. Obtain that revision separately from Braintrust for SDK-level work. The version field describes the workspace source used in the original experiment.

The pinned repository's root license is Apache-2.0 and attributes copyright to Braintrust Data LLC. The workspace package metadata declares MIT. The pinned SDK notice lists the terms for its vendored components. [Pinned source](https://github.com/braintrustdata/braintrust-sdk-javascript/tree/5286934ed8697901e8fd2b86061036529fde2758), [root license](https://github.com/braintrustdata/braintrust-sdk-javascript/blob/5286934ed8697901e8fd2b86061036529fde2758/LICENSE), [SDK notice](https://github.com/braintrustdata/braintrust-sdk-javascript/blob/5286934ed8697901e8fd2b86061036529fde2758/js/NOTICE)
