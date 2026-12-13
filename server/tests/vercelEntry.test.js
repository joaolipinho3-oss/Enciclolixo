import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, it } from "node:test";
import apiHandler from "../../api/handler.js";

describe("Vercel Express entrypoint", () => {
  let server;
  let baseUrl;
  const previousCronSecret = process.env.CRON_SECRET;

  before(async () => {
    process.env.CRON_SECRET = "test-cron-secret";
    server = createServer(apiHandler).listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (previousCronSecret === undefined) {
      delete process.env.CRON_SECRET;
    } else {
      process.env.CRON_SECRET = previousCronSecret;
    }

    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it("exports the Express app and serves the home page", async () => {
    const response = await fetch(baseUrl);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Enciclolixo/i);
  });

  it("routes API requests through Express and returns JSON", async () => {
    const response = await fetch(
      `${baseUrl}/api/handler?__route=${encodeURIComponent("/auth/login")}`,
      {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      },
    );

    assert.equal(response.status, 400);
    assert.match(response.headers.get("content-type"), /application\/json/);
  });

  it("protects the scheduled cleanup endpoint with CRON_SECRET", async () => {
    const response = await fetch(
      `${baseUrl}/api/handler?__route=${encodeURIComponent("/api/cron/post-media-cleanup")}`,
    );
    assert.equal(response.status, 401);
  });

  it("reports a missing CRON_SECRET as a configuration error", async () => {
    delete process.env.CRON_SECRET;
    const response = await fetch(
      `${baseUrl}/api/handler?__route=${encodeURIComponent("/api/cron/post-media-cleanup")}`,
      { headers: { Authorization: "Bearer test-cron-secret" } },
    );
    assert.equal(response.status, 503);
  });
});
