import app from "../artifacts/api-server/src/app";

// Vercel maps /api/* to this function. Restore the original API path before
// handing the request to Express, which mounts its router at /api.
export default function handler(
  req: Parameters<typeof app>[0],
  res: Parameters<typeof app>[1],
): void {
  const url = new URL(req.url || "/", "https://localhost");
  if (url.pathname === "/api/index") {
    const path = url.searchParams.get("__path");
    if (!path || !/^[a-zA-Z0-9/_-]+$/.test(path) || path.includes("..")) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "Rota não encontrada." }));
      return;
    }
    url.searchParams.delete("__path");
    req.url = `/api/${path}${url.search}`;
  }
  app(req, res);
}