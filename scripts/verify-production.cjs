const { spawn } = require("node:child_process");
const srv = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3190"],
  { env: { ...process.env, DWELLMATES_DEMO: "1" }, stdio: "inherit" },
);
(async () => {
  try {
    const url = "http://127.0.0.1:3190";
    let r;
    for (let i = 0; i < 60; i++) {
      try {
        r = await fetch(url);
        break;
      } catch {
        await new Promise((done) => setTimeout(done, 200));
      }
    }
    if (!r || (await r.text()).indexOf("Local preview disabled") === -1)
      throw new Error("Expected locked shell");
    for (const path of [
      "/api/state",
      "/developer",
      "/api/developer",
      "/api/conversations/sample-a",
    ]) {
      const response = await fetch(url + path);
      console.log(path, response.status);
      if (response.status !== 403) throw Error("Expected 403");
    }
    const response = await fetch(url + "/api/state", {
      method: "POST",
      headers: { Origin: url },
      body: JSON.stringify({ op: "persona", id: "developer" }),
    });
    if (response.status !== 403)
      throw Error("Persona must be locked in production");
    console.log("Production lockout verified");
  } finally {
    srv.kill("SIGTERM");
  }
})();
