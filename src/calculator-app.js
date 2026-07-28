(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));

  const expressionInput = $("#expression");
  const resultOutput = $("#result");
  const resultType = $("#resultType");
  const computeTime = $("#computeTime");
  const jobState = $("#jobState");
  const precisionSelect = $("#precision");
  const angleModeButton = $("#angleMode");
  const historyList = $("#historyList");
  const pinSetup = $("#pinSetup");
  const helpDialog = $("#helpDialog");
  const vault = $("#vault");
  const toast = $("#toast");

  const storage = {
    get(key, fallback = null) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch {}
    }
  };

  const functionLibrary = {
    scientific: [
      ["sqrt", "sqrt(|)", "root"],
      ["nthRoot", "nthRoot(|, 3)", "root n"],
      ["exp", "exp(|)", "eˣ"],
      ["ln", "ln(|)", "natural"],
      ["log10", "log10(|)", "base 10"],
      ["log2", "log2(|)", "base 2"],
      ["sin", "sin(|)", "trig"],
      ["cos", "cos(|)", "trig"],
      ["tan", "tan(|)", "trig"],
      ["asin", "asin(|)", "inverse"],
      ["acos", "acos(|)", "inverse"],
      ["atan", "atan(|)", "inverse"],
      ["sinh", "sinh(|)", "hyperbolic"],
      ["cosh", "cosh(|)", "hyperbolic"],
      ["tanh", "tanh(|)", "hyperbolic"],
      ["gamma", "gamma(|)", "Γ"],
      ["abs", "abs(|)", "magnitude"],
      ["sign", "sign(|)", "signum"],
      ["floor", "floor(|)", "round ↓"],
      ["ceil", "ceil(|)", "round ↑"]
    ],
    algebra: [
      ["simplify", "simplify(|)", "symbolic"],
      ["rationalize", "rationalize(|)", "exact ratio"],
      ["polynomial", "polynomialRoot(|)", "root"],
      ["mod", "mod(|, )", "modulo"],
      ["gcd", "gcd(|, )", "common divisor"],
      ["lcm", "lcm(|, )", "common multiple"],
      ["combinations", "combinations(|, )", "n choose k"],
      ["permutations", "permutations(|, )", "n permute k"],
      ["x variable", "x", "symbol"],
      ["y variable", "y", "symbol"],
      ["assignment", "a = |", "store value"],
      ["evaluate", "evaluate(|)", "expression"]
    ],
    calculus: [
      ["differentiate", "diff(|, x)", "symbolic"],
      ["numeric derivative", "derivative(|, x)", "math.js"],
      ["integral hint", "∫ f(x) dx", "guide"],
      ["limit hint", "lim x→a", "guide"],
      ["product", "prod(|)", "sequence"],
      ["sum", "sum(|)", "sequence"],
      ["range", "range(|, , )", "sequence"],
      ["map", "map(|, f)", "transform"]
    ],
    statistics: [
      ["mean", "mean([|])", "average"],
      ["median", "median([|])", "middle"],
      ["mode", "mode([|])", "frequency"],
      ["variance", "variance([|])", "spread"],
      ["std", "std([|])", "deviation"],
      ["quantile", "quantileSeq([|], .25)", "percentile"],
      ["min", "min([|])", "minimum"],
      ["max", "max([|])", "maximum"],
      ["sum", "sum([|])", "total"],
      ["corr", "corr([|], [])", "correlation"],
      ["random", "random()", "uniform"],
      ["randomInt", "randomInt(|)", "integer"]
    ],
    matrix: [
      ["matrix 2×2", "[[|, ], [ , ]]", "template"],
      ["determinant", "det([[|, ], [ , ]])", "det"],
      ["inverse", "inv([[|, ], [ , ]])", "A⁻¹"],
      ["transpose", "transpose([[|]])", "Aᵀ"],
      ["eigen", "eigs([[|, ], [ , ]])", "λ"],
      ["rank", "rank([[|, ], [ , ]])", "dimension"],
      ["trace", "trace([[|, ], [ , ]])", "diagonal"],
      ["identity", "identity(|)", "Iₙ"],
      ["zeros", "zeros(|, )", "zero matrix"],
      ["ones", "ones(|, )", "one matrix"],
      ["cross", "cross([|], [])", "vector"],
      ["dot", "dot([|], [])", "vector"]
    ],
    number: [
      ["is prime", "isprime(|)", "Miller–Rabin"],
      ["factor", "factor(|)", "integer"],
      ["Fibonacci", "fib(|)", "fast doubling"],
      ["exact GCD", "gcdint(|, )", "BigInt"],
      ["exact LCM", "lcmint(|, )", "BigInt"],
      ["factorial", "(|)!", "n!"],
      ["combinations", "combinations(|, )", "nCk"],
      ["permutations", "permutations(|, )", "nPk"],
      ["base 2", "bin(|)", "binary"],
      ["base 16", "hex(|)", "hexadecimal"],
      ["bit AND", "bitAnd(|, )", "integer"],
      ["bit XOR", "bitXor(|, )", "integer"]
    ],
    units: [
      ["length", "12 inch to cm", "convert"],
      ["mass", "5 kg to lbmass", "convert"],
      ["temperature", "100 degC to degF", "convert"],
      ["speed", "60 mph to km/h", "convert"],
      ["energy", "1 kWh to joule", "convert"],
      ["pressure", "1 atm to Pa", "convert"],
      ["data", "1 GiB to MB", "convert"],
      ["angle", "180 deg to rad", "convert"],
      ["time", "1 year to day", "convert"],
      ["volume", "1 liter to cm^3", "convert"]
    ],
    constants: [
      ["π", "pi", "circle"],
      ["e", "e", "Euler"],
      ["i", "i", "imaginary"],
      ["φ", "(1 + sqrt(5))/2", "golden ratio"],
      ["∞", "Infinity", "infinity"],
      ["speed of light", "299792458 m/s", "c"],
      ["gravity", "9.80665 m/s^2", "g₀"],
      ["Planck", "6.62607015e-34 J s", "h"],
      ["Avogadro", "6.02214076e23 / mol", "Nₐ"],
      ["Boltzmann", "1.380649e-23 J/K", "k"]
    ]
  };

  let angleMode = storage.get("spc.angle", "RAD");
  let history = [];
  let memory = storage.get("spc.memory", "0");
  let latestResult = "0";
  let worker = null;
  let workerUrl = null;
  let messageId = 0;
  let activeJob = null;
  let pending = new Map();
  let toastTimer = null;
  let graphPoints = [];
  let graphBounds = null;
  let vaultKey = null;
  let vaultData = null;
  let vaultSaveTimer = null;

  try {
    history = JSON.parse(storage.get("spc.history", "[]"));
    if (!Array.isArray(history)) history = [];
  } catch {
    history = [];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function startWorker() {
    if (worker) worker.terminate();
    if (workerUrl) URL.revokeObjectURL(workerUrl);
    pending.forEach(({ reject }) => reject(new Error("Calculation cancelled.")));
    pending.clear();
    const source = $("#math-worker").textContent;
    workerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    worker = new Worker(workerUrl);
    worker.onmessage = event => {
      const response = event.data;
      const request = pending.get(response.id);
      if (!request) return;
      pending.delete(response.id);
      response.ok ? request.resolve(response) : request.reject(Object.assign(new Error(response.error), { response }));
    };
    worker.onerror = event => {
      const error = new Error(event.message || "Calculation engine failed.");
      pending.forEach(({ reject }) => reject(error));
      pending.clear();
    };
    sendWorker({ type: "config", precision: Number(precisionSelect.value) }).catch(() => {});
  }

  function sendWorker(payload) {
    return new Promise((resolve, reject) => {
      const id = ++messageId;
      pending.set(id, { resolve, reject });
      worker.postMessage({ ...payload, id });
    });
  }

  function cancelActiveJob() {
    if (!activeJob) return false;
    startWorker();
    activeJob = null;
    jobState.textContent = "CANCELLED";
    jobState.classList.remove("busy");
    showToast("Calculation cancelled. Engine restarted.");
    return true;
  }

  function setBusy(isBusy) {
    jobState.textContent = isBusy ? "RUNNING / ESC TO CANCEL" : "READY";
    jobState.classList.toggle("busy", isBusy);
  }

  function insertAtCursor(text, cursorBack = 0) {
    const start = expressionInput.selectionStart;
    const end = expressionInput.selectionEnd;
    const before = expressionInput.value.slice(0, start);
    const after = expressionInput.value.slice(end);
    expressionInput.value = before + text + after;
    const next = start + text.length - cursorBack;
    expressionInput.focus();
    expressionInput.setSelectionRange(next, next);
  }

  function insertTemplate(template) {
    if (template.includes("∫") || template.startsWith("lim ")) {
      helpDialog.showModal();
      showToast("Numerical integration and limit recipes are in the guide.");
      return;
    }
    let effective = template;
    if (angleMode === "DEG") {
      effective = effective
        .replace(/^sin\(/, "sin((pi/180)*")
        .replace(/^cos\(/, "cos((pi/180)*")
        .replace(/^tan\(/, "tan((pi/180)*");
    }
    const marker = effective.indexOf("|");
    const clean = effective.replace("|", "");
    insertAtCursor(clean, marker === -1 ? 0 : clean.length - marker);
  }

  function updateAngleMode() {
    angleModeButton.textContent = angleMode;
    storage.set("spc.angle", angleMode);
  }

  function renderFunctionGrid(category) {
    const grid = $("#functionGrid");
    grid.replaceChildren();
    for (const [label, template, detail] of functionLibrary[category]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "function-chip";
      button.title = template;
      const main = document.createElement("span");
      main.textContent = label;
      const small = document.createElement("small");
      small.textContent = detail;
      button.append(main, small);
      button.addEventListener("click", () => insertTemplate(template));
      grid.append(button);
    }
  }

  function renderHistory() {
    historyList.replaceChildren();
    if (!history.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Your calculations stay on this device.";
      historyList.append(empty);
      return;
    }
    history.slice(0, 60).forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "history-item";
      const expr = document.createElement("span");
      expr.className = "history-expression";
      expr.textContent = item.expression;
      const rendered = document.createElement("span");
      rendered.className = "history-result";
      rendered.textContent = `= ${item.result}`;
      button.append(expr, rendered);
      button.addEventListener("click", () => {
        expressionInput.value = item.expression;
        expressionInput.focus();
      });
      historyList.append(button);
    });
  }

  function addHistory(expression, result) {
    history.unshift({ expression, result, at: Date.now() });
    history = history.slice(0, 60);
    storage.set("spc.history", JSON.stringify(history));
    renderHistory();
  }

  async function evaluate() {
    if (activeJob && cancelActiveJob()) return;
    const expression = expressionInput.value.trim();
    if (!expression) return;

    if (/^\d{6}$/.test(expression) && getPinRecord()) {
      setBusy(true);
      try {
        const unlocked = await unlockVault(expression);
        if (unlocked) {
          expressionInput.value = "";
          resultOutput.textContent = "WORKSPACE UNLOCKED";
          resultOutput.classList.remove("error");
          resultType.textContent = "AES-GCM LOCAL WORKSPACE";
          computeTime.textContent = "SECURE";
          return;
        }
        throw new Error("PIN not accepted.");
      } catch (error) {
        resultOutput.textContent = error.message;
        resultOutput.classList.add("error");
        resultType.textContent = "LOCKED";
        computeTime.textContent = "—";
        return;
      } finally {
        setBusy(false);
      }
    }

    setBusy(true);
    resultOutput.classList.remove("error");
    resultOutput.textContent = "COMPUTING…";
    const job = sendWorker({ type: "evaluate", expression });
    activeJob = job;
    try {
      const response = await job;
      latestResult = response.rendered;
      resultOutput.textContent = latestResult;
      resultType.textContent = response.resultType;
      computeTime.textContent = `${response.ms.toFixed(response.ms < 10 ? 2 : 1)} MS`;
      addHistory(expression, latestResult);
    } catch (error) {
      resultOutput.textContent = error.message || "Unable to calculate.";
      resultOutput.classList.add("error");
      resultType.textContent = "ERROR";
      computeTime.textContent = error.response ? `${error.response.ms.toFixed(1)} MS` : "—";
    } finally {
      if (activeJob === job) activeJob = null;
      setBusy(false);
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.append(helper);
      helper.select();
      document.execCommand("copy");
      helper.remove();
    }
  }

  function base64FromBytes(bytes) {
    let binary = "";
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary);
  }

  function bytesFromBase64(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, char => char.charCodeAt(0));
  }

  function getPinRecord() {
    try {
      const record = JSON.parse(storage.get("spc.pin", "null"));
      return record && record.version === 1 ? record : null;
    } catch {
      return null;
    }
  }

  async function deriveVaultKey(pin, salt) {
    if (!globalThis.crypto || !crypto.subtle) throw new Error("Encrypted workspace is unavailable in this browser context.");
    const pinMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(pin),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
      pinMaterial,
      256
    );
    const keyBytes = new Uint8Array(bits);
    const verifier = new Uint8Array(await crypto.subtle.digest(
      "SHA-256",
      new Uint8Array([...keyBytes, ...new TextEncoder().encode("SPC-VERIFY-V1")])
    ));
    const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt", "decrypt"]);
    keyBytes.fill(0);
    return { key, verifier };
  }

  function equalBytes(left, right) {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
    return difference === 0;
  }

  async function encryptVault(data, key) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = new TextEncoder().encode(JSON.stringify(data));
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
    return { iv: base64FromBytes(iv), cipher: base64FromBytes(new Uint8Array(cipher)) };
  }

  async function decryptVault(record, key) {
    if (!record.cipher || !record.iv) return { notes: "", snippets: [] };
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytesFromBase64(record.iv) },
      key,
      bytesFromBase64(record.cipher)
    );
    const data = JSON.parse(new TextDecoder().decode(plaintext));
    return {
      notes: typeof data.notes === "string" ? data.notes : "",
      snippets: Array.isArray(data.snippets) ? data.snippets.filter(item => typeof item === "string") : []
    };
  }

  async function createPin(pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const { key, verifier } = await deriveVaultKey(pin, salt);
    const encrypted = await encryptVault({ notes: "", snippets: [] }, key);
    const record = {
      version: 1,
      kdf: "PBKDF2-SHA-256",
      iterations: 250000,
      salt: base64FromBytes(salt),
      verifier: base64FromBytes(verifier),
      ...encrypted
    };
    if (!storage.set("spc.pin", JSON.stringify(record))) throw new Error("Local storage is unavailable.");
    vaultKey = key;
    vaultData = { notes: "", snippets: [] };
  }

  async function unlockVault(pin) {
    const record = getPinRecord();
    if (!record) return false;
    const { key, verifier } = await deriveVaultKey(pin, bytesFromBase64(record.salt));
    if (!equalBytes(verifier, bytesFromBase64(record.verifier))) return false;
    vaultData = await decryptVault(record, key);
    vaultKey = key;
    renderVault();
    vault.hidden = false;
    $("#vaultNotes").focus();
    return true;
  }

  async function saveVault() {
    if (!vaultKey || !vaultData) return;
    const record = getPinRecord();
    if (!record) return;
    $("#vaultSaveState").textContent = "SAVING…";
    const encrypted = await encryptVault(vaultData, vaultKey);
    storage.set("spc.pin", JSON.stringify({ ...record, ...encrypted }));
    $("#vaultSaveState").textContent = "ENCRYPTED / SAVED";
  }

  function scheduleVaultSave() {
    clearTimeout(vaultSaveTimer);
    $("#vaultSaveState").textContent = "UNSAVED";
    vaultSaveTimer = setTimeout(() => saveVault().catch(error => showToast(error.message)), 500);
  }

  function renderVault() {
    if (!vaultData) return;
    $("#vaultNotes").value = vaultData.notes;
    const list = $("#snippetList");
    list.replaceChildren();
    if (!vaultData.snippets.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Add formulas you want available in your private workspace.";
      list.append(empty);
    }
    vaultData.snippets.forEach((snippet, index) => {
      const row = document.createElement("div");
      row.className = "snippet";
      const input = document.createElement("input");
      input.value = snippet;
      input.setAttribute("aria-label", `Private formula ${index + 1}`);
      input.addEventListener("input", () => {
        vaultData.snippets[index] = input.value;
        scheduleVaultSave();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "DEL";
      remove.addEventListener("click", () => {
        vaultData.snippets.splice(index, 1);
        renderVault();
        scheduleVaultSave();
      });
      row.append(input, remove);
      list.append(row);
    });
  }

  async function lockVault() {
    clearTimeout(vaultSaveTimer);
    await saveVault();
    vaultKey = null;
    vaultData = null;
    $("#vaultNotes").value = "";
    $("#snippetList").replaceChildren();
    vault.hidden = true;
    expressionInput.focus();
    showToast("Private workspace locked.");
  }

  function drawGraph(points) {
    const canvas = $("#graphCanvas");
    const width = Math.max(320, canvas.clientWidth);
    const height = Math.max(220, canvas.clientHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const context = canvas.getContext("2d");
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#090b08";
    context.fillRect(0, 0, width, height);

    const finiteY = points.map(point => point[1]).filter(Number.isFinite).sort((a, b) => a - b);
    if (!finiteY.length) throw new Error("No finite points to draw in this range.");
    let yMin = finiteY[Math.floor(finiteY.length * .02)];
    let yMax = finiteY[Math.min(finiteY.length - 1, Math.floor(finiteY.length * .98))];
    if (yMin === yMax) { yMin -= 1; yMax += 1; }
    const padding = (yMax - yMin) * .08;
    yMin -= padding;
    yMax += padding;
    const xMin = points[0][0];
    const xMax = points[points.length - 1][0];
    graphBounds = { xMin, xMax, yMin, yMax, width, height };

    const px = x => (x - xMin) / (xMax - xMin) * width;
    const py = y => height - (y - yMin) / (yMax - yMin) * height;

    context.strokeStyle = "#252b23";
    context.lineWidth = 1;
    for (let index = 0; index <= 10; index++) {
      context.beginPath();
      context.moveTo(width * index / 10, 0);
      context.lineTo(width * index / 10, height);
      context.stroke();
    }
    for (let index = 0; index <= 6; index++) {
      context.beginPath();
      context.moveTo(0, height * index / 6);
      context.lineTo(width, height * index / 6);
      context.stroke();
    }
    context.strokeStyle = "#70786a";
    if (xMin <= 0 && xMax >= 0) {
      context.beginPath();
      context.moveTo(px(0), 0);
      context.lineTo(px(0), height);
      context.stroke();
    }
    if (yMin <= 0 && yMax >= 0) {
      context.beginPath();
      context.moveTo(0, py(0));
      context.lineTo(width, py(0));
      context.stroke();
    }

    context.strokeStyle = "#c9ff3f";
    context.lineWidth = 2;
    context.beginPath();
    let drawing = false;
    for (const [x, y] of points) {
      if (!Number.isFinite(y) || y < yMin - (yMax - yMin) || y > yMax + (yMax - yMin)) {
        drawing = false;
        continue;
      }
      const xPixel = px(x);
      const yPixel = py(y);
      if (!drawing) {
        context.moveTo(xPixel, yPixel);
        drawing = true;
      } else {
        context.lineTo(xPixel, yPixel);
      }
    }
    context.stroke();
  }

  async function requestGraph() {
    const graphExpression = $("#graphExpression").value.trim();
    const xMin = Number($("#xMin").value);
    const xMax = Number($("#xMax").value);
    if (!graphExpression || !Number.isFinite(xMin) || !Number.isFinite(xMax) || xMin >= xMax) {
      showToast("Enter a valid expression and X range.");
      return;
    }
    $("#drawGraph").textContent = "DRAWING…";
    $("#drawGraph").disabled = true;
    try {
      const response = await sendWorker({ type: "graph", expression: graphExpression, xMin, xMax, samples: 700 });
      graphPoints = response.points;
      drawGraph(graphPoints);
      $("#graphReadout").textContent = `${graphExpression} • ${response.ms.toFixed(1)} ms • y range auto-fitted`;
    } catch (error) {
      showToast(error.message);
    } finally {
      $("#drawGraph").textContent = "DRAW";
      $("#drawGraph").disabled = false;
    }
  }

  function bindEvents() {
    document.addEventListener("click", event => {
      const insert = event.target.closest("[data-insert]");
      if (insert) insertAtCursor(insert.dataset.insert);
      const template = event.target.closest("[data-template]");
      if (template) insertTemplate(template.dataset.template);
      const action = event.target.closest("[data-action]");
      if (!action) return;
      switch (action.dataset.action) {
        case "clear":
          expressionInput.value = "";
          resultOutput.textContent = "0";
          resultOutput.classList.remove("error");
          resultType.textContent = "CLEARED";
          break;
        case "backspace": {
          const start = expressionInput.selectionStart;
          const end = expressionInput.selectionEnd;
          if (start !== end) {
            expressionInput.setRangeText("", start, end, "end");
          } else if (start > 0) {
            expressionInput.setRangeText("", start - 1, start, "end");
          }
          expressionInput.focus();
          break;
        }
        case "evaluate": evaluate(); break;
        case "memory-clear":
          memory = "0";
          storage.set("spc.memory", memory);
          showToast("Memory cleared.");
          break;
        case "memory-recall": insertAtCursor(memory); break;
        case "memory-add":
          memory = latestResult;
          storage.set("spc.memory", memory);
          showToast("Result stored in memory.");
          break;
        case "memory-subtract":
          insertAtCursor(`-(${memory})`);
          break;
      }
    });

    expressionInput.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        evaluate();
      } else if (event.key === "Escape") {
        cancelActiveJob();
      }
    });

    $$(".category-tab").forEach(button => {
      button.addEventListener("click", () => {
        $$(".category-tab").forEach(tab => tab.classList.toggle("active", tab === button));
        renderFunctionGrid(button.dataset.category);
      });
    });

    angleModeButton.addEventListener("click", () => {
      angleMode = angleMode === "RAD" ? "DEG" : "RAD";
      updateAngleMode();
      showToast(`Angle insertion mode: ${angleMode}`);
    });

    precisionSelect.addEventListener("change", async () => {
      storage.set("spc.precision", precisionSelect.value);
      await sendWorker({ type: "config", precision: Number(precisionSelect.value) });
      resultType.textContent = `${precisionSelect.value}-DIGIT PRECISION`;
      showToast(`Precision set to ${precisionSelect.value} significant digits.`);
    });

    $("#copyResult").addEventListener("click", async () => {
      await copyText(latestResult);
      showToast("Result copied.");
    });

    $("#clearHistory").addEventListener("click", () => {
      history = [];
      storage.set("spc.history", "[]");
      renderHistory();
    });

    $("#openHelp").addEventListener("click", () => helpDialog.showModal());
    $("#setupPinFromHelp").addEventListener("click", event => {
      event.preventDefault();
      helpDialog.close();
      if (getPinRecord()) {
        showToast("Enter your 6-digit PIN in the calculator and press = to manage the workspace.");
      } else {
        pinSetup.showModal();
      }
    });

    $("#skipPin").addEventListener("click", () => {
      pinSetup.close();
      showToast("Calculator ready. You can set a PIN later from Guide.");
    });

    $("#pinSetupForm").addEventListener("submit", async event => {
      event.preventDefault();
      const pin = $("#newPin").value;
      const confirmation = $("#confirmPin").value;
      const error = $("#pinSetupError");
      error.textContent = "";
      if (!/^\d{6}$/.test(pin)) {
        error.textContent = "Use exactly six digits.";
        return;
      }
      if (pin !== confirmation) {
        error.textContent = "The PIN entries do not match.";
        return;
      }
      try {
        await createPin(pin);
        pinSetup.close();
        $("#pinSetupForm").reset();
        renderVault();
        vault.hidden = false;
        showToast("PIN created. Private workspace unlocked.");
      } catch (setupError) {
        error.textContent = setupError.message;
      }
    });

    $("#vaultNotes").addEventListener("input", event => {
      if (!vaultData) return;
      vaultData.notes = event.target.value;
      scheduleVaultSave();
    });

    $("#addSnippet").addEventListener("click", () => {
      if (!vaultData) return;
      vaultData.snippets.push("");
      renderVault();
      scheduleVaultSave();
      const inputs = $$("#snippetList input");
      inputs[inputs.length - 1]?.focus();
    });

    $("#lockVault").addEventListener("click", () => lockVault().catch(error => showToast(error.message)));

    $("#resetVault").addEventListener("click", () => {
      if (!confirm("Delete the encrypted workspace, PIN verifier, notes, and formulas from this device? This cannot be undone.")) return;
      clearTimeout(vaultSaveTimer);
      storage.remove("spc.pin");
      vaultKey = null;
      vaultData = null;
      vault.hidden = true;
      showToast("PIN and encrypted workspace deleted.");
      setTimeout(() => pinSetup.showModal(), 300);
    });

    $("#exportVault").addEventListener("click", () => {
      const record = storage.get("spc.pin");
      if (!record) return;
      const blob = new Blob([JSON.stringify({
        format: "super-powerful-calculator-encrypted-workspace",
        exportedAt: new Date().toISOString(),
        record: JSON.parse(record)
      }, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "SPC-encrypted-workspace.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });

    $("#toggleGraph").addEventListener("click", () => {
      const body = $("#graphBody");
      body.hidden = !body.hidden;
      $("#toggleGraph").textContent = body.hidden ? "OPEN" : "CLOSE";
      if (!body.hidden && !graphPoints.length) requestGraph();
    });
    $("#drawGraph").addEventListener("click", requestGraph);
    window.addEventListener("resize", () => {
      if (graphPoints.length && !$("#graphBody").hidden) drawGraph(graphPoints);
    });

    $("#graphCanvas").addEventListener("pointermove", event => {
      if (!graphBounds || !graphPoints.length) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const index = Math.min(graphPoints.length - 1, Math.round(ratio * (graphPoints.length - 1)));
      const [x, y] = graphPoints[index];
      $("#graphReadout").textContent = `x = ${x.toPrecision(7)}   y = ${Number.isFinite(y) ? y.toPrecision(9) : "undefined"}`;
    });
  }

  function initialize() {
    const storedPrecision = storage.get("spc.precision", "128");
    if ($(`#precision option[value="${storedPrecision}"]`)) precisionSelect.value = storedPrecision;
    updateAngleMode();
    renderFunctionGrid("scientific");
    renderHistory();
    bindEvents();
    startWorker();
    setTimeout(() => {
      if (!getPinRecord() && !pinSetup.open) pinSetup.showModal();
    }, 220);
    expressionInput.focus();
  }

  initialize();
})();
