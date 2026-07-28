let precision = 128;
const scope = new Map();

function configure(nextPrecision) {
  precision = Math.max(32, Math.min(2048, Number(nextPrecision) || 128));
  math.config({ number: "BigNumber", precision, predictable: false });
}

configure(precision);

function formatValue(value) {
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value === null || value === undefined) return String(value);
  return math.format(value, {
    precision: Math.min(precision, 256),
    lowerExp: -12,
    upperExp: Math.max(20, Math.min(precision, 256))
  });
}

function classify(value) {
  if (typeof value === "bigint") return "BIGINT";
  if (typeof value === "boolean") return "BOOLEAN";
  if (math.isBigNumber(value)) return "BIGNUMBER";
  if (math.isComplex(value)) return "COMPLEX";
  if (math.isMatrix(value) || Array.isArray(value)) return "MATRIX / ARRAY";
  if (math.isUnit(value)) return "UNIT";
  if (value && value.isNode) return "SYMBOLIC";
  return String(typeof value).toUpperCase();
}

function toBigIntStrict(raw) {
  const text = String(raw).trim();
  if (!/^-?\d+$/.test(text)) throw new Error("This number-theory command requires an integer.");
  return BigInt(text);
}

function absBigInt(n) { return n < 0n ? -n : n; }

function gcdBigInt(a, b) {
  a = absBigInt(a);
  b = absBigInt(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function modPow(base, exponent, modulus) {
  let result = 1n;
  base %= modulus;
  while (exponent > 0n) {
    if (exponent & 1n) result = result * base % modulus;
    base = base * base % modulus;
    exponent >>= 1n;
  }
  return result;
}

function isPrimeBigInt(n) {
  if (n < 2n) return false;
  const small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  if (small.includes(n)) return true;
  if (small.some(p => n % p === 0n)) return false;
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  const bases = n < 341550071728321n
    ? [2n, 3n, 5n, 7n, 11n, 13n, 17n]
    : [2n, 325n, 9375n, 28178n, 450775n, 9780504n, 1795265022n];
  witness: for (const rawBase of bases) {
    const a = rawBase % n;
    if (a === 0n) continue;
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let r = 1; r < s; r++) {
      x = x * x % n;
      if (x === n - 1n) continue witness;
    }
    return false;
  }
  return true;
}

function fibonacciPair(n) {
  if (n === 0n) return [0n, 1n];
  const [a, b] = fibonacciPair(n >> 1n);
  const c = a * ((b << 1n) - a);
  const d = a * a + b * b;
  return n & 1n ? [d, c + d] : [c, d];
}

function factorInteger(n) {
  n = absBigInt(n);
  if (n < 2n) return [n];
  const factors = [];
  while (n % 2n === 0n) { factors.push(2n); n /= 2n; }
  let p = 3n;
  const trialLimit = 5_000_000n;
  while (p * p <= n && p <= trialLimit) {
    while (n % p === 0n) { factors.push(p); n /= p; }
    p += 2n;
  }
  if (n > 1n) factors.push(n);
  return factors;
}

function parseSpecial(expression) {
  let match = expression.match(/^diff\(([\s\S]+),\s*([A-Za-z]\w*)\)$/i);
  if (match) {
    const value = math.derivative(match[1], match[2]);
    return { value, rendered: value.toString(), type: "SYMBOLIC DERIVATIVE" };
  }
  match = expression.match(/^simplify\(([\s\S]+)\)$/i);
  if (match) {
    const value = math.simplify(match[1]);
    return { value, rendered: value.toString(), type: "SIMPLIFIED SYMBOLIC" };
  }
  match = expression.match(/^factor\(\s*(-?\d+)\s*\)$/i);
  if (match) {
    const factors = factorInteger(toBigIntStrict(match[1]));
    return { value: factors, rendered: factors.join(" × "), type: "PRIME FACTORIZATION" };
  }
  match = expression.match(/^isprime\(\s*(-?\d+)\s*\)$/i);
  if (match) {
    const value = isPrimeBigInt(toBigIntStrict(match[1]));
    return { value, rendered: String(value), type: "PRIMALITY TEST" };
  }
  match = expression.match(/^fib\(\s*(\d+)\s*\)$/i);
  if (match) {
    const n = toBigIntStrict(match[1]);
    if (n > 1_000_000n) throw new Error("fib(n) is limited to n ≤ 1,000,000 to protect this device.");
    const value = fibonacciPair(n)[0];
    return { value, rendered: value.toString(), type: "EXACT FIBONACCI" };
  }
  match = expression.match(/^gcdint\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/i);
  if (match) {
    const value = gcdBigInt(toBigIntStrict(match[1]), toBigIntStrict(match[2]));
    return { value, rendered: value.toString(), type: "EXACT INTEGER GCD" };
  }
  match = expression.match(/^lcmint\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/i);
  if (match) {
    const a = toBigIntStrict(match[1]);
    const b = toBigIntStrict(match[2]);
    const value = a === 0n || b === 0n ? 0n : absBigInt(a / gcdBigInt(a, b) * b);
    return { value, rendered: value.toString(), type: "EXACT INTEGER LCM" };
  }
  return null;
}

function evaluateExpression(expression) {
  if (expression.length > 5000) throw new Error("Expression is too long (5,000 character limit).");
  if (/\^\s*\d{9,}/.test(expression)) throw new Error("Exponent is too large for an interactive device calculation.");
  const special = parseSpecial(expression);
  if (special) return special;
  const value = math.evaluate(expression, scope);
  scope.set("Ans", value);
  return { value, rendered: formatValue(value), type: classify(value) };
}

function graphExpression(expression, xMin, xMax, samples) {
  const count = Math.max(100, Math.min(1200, samples || 600));
  const node = math.compile(expression);
  const points = new Array(count);
  for (let i = 0; i < count; i++) {
    const x = xMin + (xMax - xMin) * i / (count - 1);
    let y = NaN;
    try {
      const raw = node.evaluate({ x });
      y = Number(raw && typeof raw.toNumber === "function" ? raw.toNumber() : raw);
      if (!Number.isFinite(y)) y = NaN;
    } catch {}
    points[i] = [x, y];
  }
  return points;
}

self.onmessage = event => {
  const message = event.data;
  const started = performance.now();
  try {
    if (message.type === "config") {
      configure(message.precision);
      self.postMessage({ id: message.id, ok: true, type: "CONFIG", rendered: String(precision), ms: performance.now() - started });
      return;
    }
    if (message.type === "graph") {
      const points = graphExpression(message.expression, message.xMin, message.xMax, message.samples);
      self.postMessage({ id: message.id, ok: true, type: "GRAPH", points, ms: performance.now() - started });
      return;
    }
    const result = evaluateExpression(message.expression);
    self.postMessage({
      id: message.id,
      ok: true,
      rendered: result.rendered,
      resultType: result.type,
      ms: performance.now() - started
    });
  } catch (error) {
    self.postMessage({
      id: message.id,
      ok: false,
      error: error && error.message ? error.message : String(error),
      ms: performance.now() - started
    });
  }
};
