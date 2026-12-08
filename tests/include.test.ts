declare const require: (name: string) => any;

import "./helpers/vscode";
const assert = require("assert/strict");
const test = require("node:test");
const fs = require("fs");
const os = require("os");
const path = require("path");
import { Include } from "../src/core/Projects/Items/Include";
import type { ProjectItemEntry } from "../src/core/Projects/Items/ProjectItemEntry";

// root/main.cpp is included by root/project_solution/app.vcxproj as "..\main.cpp" (#279)
const root = fs.mkdtempSync(path.join(os.tmpdir(), "include-test-"));
const projectBasePath = path.join(root, "project_solution");
fs.mkdirSync(projectBasePath);
fs.writeFileSync(path.join(root, "main.cpp"), "");
fs.writeFileSync(path.join(projectBasePath, "local.cpp"), "");
fs.mkdirSync(path.join(root, "third_party", "engine"), { recursive: true });
fs.writeFileSync(path.join(root, "third_party", "engine", "engine.cpp"), "");

test("an include in a parent folder keeps its ..", async () => {
    const entries: ProjectItemEntry[] = [];
    await new Include("ClCompile", ".." + path.sep + "main.cpp").getEntries(projectBasePath, entries);

    assert.equal(entries.length, 1);
    assert.equal(entries[0].fullPath, path.join(root, "main.cpp"));
    assert.equal(entries[0].relativePath, "main.cpp");
    assert.equal(entries[0].isLink, true);
});

test("an include deeper in a parent folder shows at the project root", async () => {
    const entries: ProjectItemEntry[] = [];
    await new Include("ClCompile", path.join("..", "third_party", "engine", "engine.cpp")).getEntries(projectBasePath, entries);

    assert.equal(entries.length, 1);
    assert.equal(entries[0].fullPath, path.join(root, "third_party", "engine", "engine.cpp"));
    assert.equal(entries[0].relativePath, "engine.cpp");
    assert.equal(entries[0].isLink, true);
});

test("an include in the project folder is unchanged", async () => {
    const entries: ProjectItemEntry[] = [];
    await new Include("ClCompile", "local.cpp").getEntries(projectBasePath, entries);

    assert.equal(entries.length, 1);
    assert.equal(entries[0].fullPath, path.join(projectBasePath, "local.cpp"));
    assert.equal(entries[0].relativePath, "local.cpp");
    assert.equal(entries[0].isLink, false);
});
