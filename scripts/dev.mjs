import { spawn } from "node:child_process";

// Both sites run together in development: NeoAni on 4321, NeoWatch on 4322
// (the ports come from each app's nuxt.config).
const apps = ["anime", "movies"];
const children = apps.map((app) =>
  spawn("npm", ["run", "dev", "--workspace", `@neowatch/${app}`], {
    stdio: "inherit",
    shell: true,
  }),
);

const stop = () => {
  for (const child of children) child.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

for (const child of children) {
  child.on("exit", (code) => {
    if (code !== 0) stop();
  });
}
