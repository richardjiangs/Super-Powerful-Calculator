import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const calculator = await readFile(new URL("Calculator.html", root), "utf8");
const workerMatch = calculator.match(/<script id="math-worker" type="text\/plain">([\s\S]*?)<\/script>/);

assert.ok(workerMatch, "Calculator.html contains its inline worker");
assert.doesNotMatch(calculator, /\/\*__(?:CALCULATOR|MATHJS)/);
assert.doesNotMatch(calculator, /<script[^>]+\bsrc=/i);
assert.doesNotMatch(calculator, /<link[^>]+\bhref=/i);

globalThis.self = globalThis;
Function(workerMatch[1])();

let requestId = 0;
function send(data) {
  let response;
  globalThis.postMessage = message => { response = message; };
  globalThis.onmessage({ data: { ...data, id: ++requestId } });
  assert.ok(response, "worker returned a response");
  return response;
}

function evaluate(expression) {
  const response = send({ type: "evaluate", expression });
  assert.equal(response.ok, true, response.error);
  return response;
}

test("calculates exact high powers", () => {
  assert.equal(
    evaluate("2^256").rendered,
    "115792089237316195423570985008687907853269984665640564039457584007913129639936"
  );
});

test("supports symbolic calculus and matrices", () => {
  const derivative = evaluate("diff(sin(x)^2, x)").rendered;
  assert.match(derivative, /sin\(x\)/);
  assert.match(derivative, /cos\(x\)/);
  assert.equal(evaluate("det([[1,2],[3,4]])").rendered, "-2");
});

test("supports exact number theory helpers", () => {
  assert.equal(evaluate("isprime(32416190071)").rendered, "true");
  assert.equal(evaluate("fib(100)").rendered, "354224848179261915075");
  assert.equal(evaluate("gcdint(123456789123456789, 987654321)").rendered, "9");
});

test("supports complex values and unit conversion", () => {
  assert.match(evaluate("sqrt(-1)").rendered, /i/);
  assert.match(evaluate("12 inch to cm").rendered, /30\.48 cm/);
});

test("builds graph samples", () => {
  const response = send({ type: "graph", expression: "sin(x)", xMin: -3.14, xMax: 3.14, samples: 240 });
  assert.equal(response.ok, true, response.error);
  assert.equal(response.points.length, 240);
  assert.ok(response.points.every(point => point.length === 2));
});

test("Mac command payload round-trips to the calculator", async () => {
  const command = await readFile(new URL("Calculator.command", root), "utf8");
  const payload = command.match(/^payload='([^']+)'$/m);
  assert.ok(payload, "Calculator.command contains its embedded payload");
  const decoded = gunzipSync(Buffer.from(payload[1], "base64")).toString("utf8");
  assert.equal(decoded, calculator);
});
