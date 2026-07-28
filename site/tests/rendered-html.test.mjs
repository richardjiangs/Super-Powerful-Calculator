import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the calculator download page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Super Powerful Calculator/);
  assert.match(html, /Do the/);
  assert.match(html, /DOWNLOAD CALCULATOR\.COMMAND/);
  assert.match(html, /1G3owA2kPUuYS45XGyj8p8M3kgdHQzePBs/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});
