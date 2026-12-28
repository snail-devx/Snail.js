/**
 * 生成发布NPM包的脚本
 *  1、生成打包文件
 *  2、生成npm包文件
 *  3、发布npm包：受 needPublish 与预发布参数（--prepublish）控制
 */

import { execaSync } from "execa";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "fs";
import { resolve } from "path";
import picocolors from "picocolors";
import { fileURLToPath } from "url";
import { argMap, buildPackage } from "./build.js";
import {
    DIR_RELEASEROOT, DIR_TEMPROOT, allPackages, getPackages,
    reMakeDir, step, trace
} from "./util.js";

/** 文件所处目录路径  */
const __dirname = fileURLToPath(new URL('.', import.meta.url));
/** 默认copy的文件 */
const DEFAULT_FILES = ["index.js", "package.json", "LICENSE", "README.md", ".code-snippets", "AGENTS.md", "llms.txt"];
/** 默认共享的文件 */
const DEFAULT_SHARED = ["LICENSE"];
/** 递归复制目录（全量复制所有文件与子目录，仅使用 Node 原生 API，不依赖系统命令） */
function copyDirRecursive(src, target) {
    mkdirSync(target, { recursive: true });
    for (const entry of readdirSync(src, { withFileTypes: true })) {
        const from = resolve(src, entry.name);
        const to = resolve(target, entry.name);
        if (entry.isDirectory()) copyDirRecursive(from, to);
        else copyFileSync(from, to);
    }
}
/** 是否需要发布 */
// const needPublish = existsSync(resolve(__dirname, "../.snail.publish"));
var needPublish = true;
// needPublish = false; // 默认关闭自动发布，避免误执行 npm publish
/** 预发布参数：--prepublish；只生成发布包，不执行 npm publish */
const isPreRelease = argMap.prepublish == true;
/** 最终是否执行 npm publish：预发布模式下一律不发布 */
const shouldPublish = needPublish && !isPreRelease;

/**
 * 发布指定包；构建npm项目，自动版本号、自动publish
 * @param {import("../typings/package").Package} pkg 
 */
function releasePackage(pkg) {
    reMakeDir(pkg.releaseRoot);
    //  1、编译构建，需要为生产环境
    buildPackage(pkg, true);
    //  2、生成npm包文件
    step(`\r\n👉 生成NPM包：${pkg.releaseRoot}`);
    //      递增版本号：后续看情况精确处理；不自动增加版本号，根据情况进行自增
    // needPublish && execaSync(
    //     "npm",
    //     ["version", "patch"],
    //     { cwd: pkg.root, stdio: "inherit" }
    // );
    //      1、  默认文件：package.json，license，README、、、
    DEFAULT_FILES.forEach(file => {
        const src = resolve(pkg.root, file);
        const target = resolve(pkg.releaseRoot, file);
        trace(`--copy \t${src} \t➡️\t ${target}`);
        existsSync(src) && copyFileSync(src, target);
    });
    //      1.1、docs 目录：递归全量复制该目录下所有文件与子目录
    const docsSrc = resolve(pkg.root, "docs");
    const docsDest = resolve(pkg.releaseRoot, "docs");
    if (existsSync(docsSrc)) {
        trace(`--copy \t${docsSrc} \t➡️\t ${docsDest}`);
        copyDirRecursive(docsSrc, docsDest);
    }
    //      2、补充共享文件：若已经存在则忽略
    step(`\r\n👉 补充共享文件`);
    DEFAULT_SHARED.forEach(file => {
        const src = resolve(__dirname, "../", file);
        const dest = resolve(pkg.releaseRoot, file);
        trace(`--copy \t${src} \t➡️\t ${dest}`);
        existsSync(src) && (existsSync(dest) || copyFileSync(src, dest));
    });
    //  3、发布npm包：预发布模式或 needPublish 为 false 时跳过
    if (shouldPublish) {
        step(`\r\n👉 执行 npm publish`);
        execaSync(
            "npm",
            ["publish"],
            { cwd: pkg.releaseRoot, stdio: "inherit" }
        );
    } else {
        step(`\r\n👉 跳过 npm publish（${isPreRelease ? "预发布模式" : "needPublish=false"}）`);
    }
}


//  自执行，执行打包操作：直接运行此文件时才执行
if (fileURLToPath(import.meta.url) === process.argv[1]) {
    //  1、遍历需要发布的包：打包生成js、合并.d.ts文件，生成npm包文件
    (argMap._.length > 0 ? getPackages(argMap._) : allPackages)
        .forEach(releasePackage);
    //  2、生成完成后，输入release目录，删除临时目录
    existsSync(DIR_TEMPROOT) && rmSync(DIR_TEMPROOT, { recursive: true });
    console.log(picocolors.green(`\r\n👋 ${isPreRelease ? "预发布完成（未执行 npm publish）" : "发布成功"} \t${DIR_RELEASEROOT}\r\n`));
}