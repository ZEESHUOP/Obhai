const TelegramBot = require("node-telegram-bot-api");
const express = require("express");

// ================= CONFIG =================
const TOKEN = "8022981507:AAGOoKHJQOfeRja3bMxhVDm3kxIpkD5eRUQ";
const SECRET_KEY = "8881";
const MAX_ATTEMPTS = 3;
const OWNER_URL = "https://t.me/SKYxDARK007";
const WEBAPP_URL = "https://chat.wrmgpt.com/chat/c6dd2f3d-5ac9-4346-9585-788d65b58ab0";
// ==========================================

const bot = new TelegramBot(TOKEN, { polling: true });
const app = express();

// keep Replit alive
app.get("/", (req, res) => res.send("Bot Online"));
app.listen(3000);

// user state
const waitingForKey = new Set();
const attempts = {};

// /start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  attempts[chatId] = 0;
  waitingForKey.add(chatId);

  bot.sendMessage(
    chatId,
    "🔐 Enter Access Key",
    { parse_mode: "Markdown" }
  );
});

// message handler
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!waitingForKey.has(chatId)) return;
  if (!text || text.startsWith("/")) return;

  if (!attempts[chatId]) attempts[chatId] = 0;
  if (attempts[chatId] >= MAX_ATTEMPTS) return;

  if (text === SECRET_KEY) {
    waitingForKey.delete(chatId);
    await loadingAnimation(chatId, true);
  } else {
    attempts[chatId]++;

    await loadingAnimation(chatId, false);

    if (attempts[chatId] >= MAX_ATTEMPTS) {
      waitingForKey.delete(chatId);

      bot.sendMessage(
        chatId,
        `🚫 *Access Locked*\n\nContact For Bot Access:\n👉 [Owner](${OWNER_URL})`,
        {
          parse_mode: "Markdown",
          disable_web_page_preview: true
        }
      );
    }
  }
});

// loading animation
async function loadingAnimation(chatId, success) {
  let msg = await bot.sendMessage(
    chatId,
    "🟩 Loading...\n[          ] 0%"
  );

  for (let i = 1; i <= 100; i += 5) {
    const blocks = Math.floor(i / 10);
    const bar = "█".repeat(blocks) + " ".repeat(10 - blocks);

    await bot.editMessageText(
      `🟩 Loading...\n[${bar}] ${i}%`,
      {
        chat_id: chatId,
        message_id: msg.message_id
      }
    );

    await sleep(120);
  }

  if (!success) {
    await bot.editMessageText(
      "❌ WRONG KEY",
      {
        chat_id: chatId,
        message_id: msg.message_id,
        parse_mode: "Markdown"
      }
    );
    return;
  }

  // success
  await bot.editMessageText(
    "✅ ACCESS GRANTED",
    {
      chat_id: chatId,
      message_id: msg.message_id,
      parse_mode: "Markdown"
    }
  );

  // send image (UPDATED)
  await bot.sendPhoto(
    chatId,
    "https://i.ibb.co/B5hkBcc6/IMG-20260207-182946-767.jpg"
  );

  // WebApp button
  await bot.sendMessage(
    chatId,
    "Get Free Of Cost Worm Gpt Access Developed By ZEESHAN HACKER @SKYxDARK007",
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "▶ Open",
              web_app: {
                url: WEBAPP_URL
              }
            }
          ]
        ]
      }
    }
  );
}

// helper
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}