import { spawn } from "node:child_process";

function start(scriptName, label) {
    const child = spawn("npm", ["run", scriptName], {
        stdio: "inherit",
        shell: true,
    });

    child.on("exit", (code, signal) => {
        if (signal || code !== 0) {
            process.exitCode = code ?? 1;
            shutdown();
        }
    });

    console.log(`[${label}] started`);
    return child;
}

const processes = [
    start("dev:client", "client"),
    start("dev:server", "server"),
];

function shutdown() {
    for (const child of processes) {
        if (!child.killed) {
            child.kill();
        }
    }
}

process.on("SIGINT", () => {
    shutdown();
    process.exit(0);
});

process.on("SIGTERM", () => {
    shutdown();
    process.exit(0);
});
