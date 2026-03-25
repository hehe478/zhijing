import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { chromium } from "playwright";

const authStatePath = path.resolve(
  process.env.DOUBAO_AUTH_STATE_PATH || "playwright/.auth/doubao.json"
);

async function main() {
  fs.mkdirSync(path.dirname(authStatePath), { recursive: true });

  const browser = await chromium.launch({
    headless: false,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
  });
  const context = await browser.newContext({ locale: "zh-CN" });
  const page = await context.newPage();
  const rl = readline.createInterface({ input, output });

  try {
    await page.goto("https://www.doubao.com/chat/", {
      waitUntil: "domcontentloaded",
      timeout: 45_000
    });

    console.log("");
    console.log("1. 在打开的浏览器里完成豆包登录。");
    console.log("2. 确认你已经能进入聊天页面。");
    console.log("3. 回到终端后按回车，保存登录态。");
    console.log("");

    await rl.question("登录完成后按回车继续...");
    await context.storageState({ path: authStatePath });
    console.log(`已保存 Doubao 登录态: ${authStatePath}`);
  } finally {
    rl.close();
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
