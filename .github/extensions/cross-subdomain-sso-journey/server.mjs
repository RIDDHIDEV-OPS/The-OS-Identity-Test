import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const pagePath = fileURLToPath(new URL("./journey.html", import.meta.url));
const servers = new Map();

async function startServer() {
  const html = await readFile(pagePath);
  const server = createServer((request, response) => {
    if (request.method !== "GET" || request.url !== "/") {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    response.end(html);
  });

  await new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once("error", onError);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", onError);
      resolve();
    });
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    await new Promise((resolve) => server.close(resolve));
    throw new Error("Unable to determine the journey canvas server address.");
  }

  return {
    server,
    url: `http://127.0.0.1:${address.port}/`,
  };
}

export async function openJourneyServer(instanceId) {
  let pending = servers.get(instanceId);
  if (!pending) {
    pending = startServer();
    servers.set(instanceId, pending);
    pending.catch(() => {
      if (servers.get(instanceId) === pending) {
        servers.delete(instanceId);
      }
    });
  }

  const entry = await pending;
  return entry.url;
}

export async function closeJourneyServer(instanceId) {
  const pending = servers.get(instanceId);
  if (!pending) return;

  servers.delete(instanceId);
  const { server } = await pending;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}
