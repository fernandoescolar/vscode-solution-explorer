declare const require: (name: string) => any;

// A minimal "vscode" module for tests of code that reads the disk through
// @extensions/fs: Uri.file and workspace.fs.stat/readDirectory over node's fs.
const Module = require("module");
const fs = require("fs");

const FileType = { File: 1, Directory: 2 };
const typeOf = (stat: any) => stat.isDirectory() ? FileType.Directory : FileType.File;

const vscode = {
    FileType,
    Uri: { file: (fsPath: string) => ({ fsPath }) },
    workspace: {
        fs: {
            stat: async (uri: any) => ({ type: typeOf(fs.statSync(uri.fsPath)) }),
            readDirectory: async (uri: any) => fs.readdirSync(uri.fsPath, { withFileTypes: true })
                .map((entry: any) => [entry.name, entry.isDirectory() ? FileType.Directory : FileType.File])
        }
    }
};

const load = Module._load;
Module._load = function (request: string, ...rest: any[]) {
    return request === "vscode" ? vscode : load.call(this, request, ...rest);
};

export {};
