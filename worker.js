function tgCall(token, method, body) {
  return fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("ok");
    if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET) {
      return new Response("forbidden", { status: 403 });
    }

    const update = await request.json();
    const msg = update.message;
    if (!msg || !msg.text || msg.chat.type !== "private") return new Response("ok");

    const chat_id = msg.chat.id;
    const cmd = msg.text.trim().split(/\s+/)[0].split("@")[0].toLowerCase();

    const shopKeyboard = { inline_keyboard: [[{ text: "Открыть магазин", web_app: { url: env.MINI_APP_URL } }]] };
    const ownerKeyboard = { inline_keyboard: [[{ text: "Написать владельцу", url: "https://t.me/xoecs" }]] };
    const channelKeyboard = { inline_keyboard: [[{ text: "Открыть канал", url: "https://t.me/criptle" }]] };

    function send(text, reply_markup) {
      return tgCall(env.BOT_TOKEN, "sendMessage", { chat_id: chat_id, text: text, reply_markup: reply_markup });
    }

    if (cmd === "/start") {
      await send("Добро пожаловать в criptle store. Здесь цифровые товары для трейдеров и разработчиков.", shopKeyboard);
    } else if (cmd === "/shop") {
      await send("Каталог товаров:", shopKeyboard);
    } else if (cmd === "/contact") {
      await send("Напишите владельцу магазина, он ответит по заказу.", ownerKeyboard);
    } else if (cmd === "/channel") {
      await send("Открыть канал criptle:", channelKeyboard);
    } else if (cmd === "/help") {
      await send("Выберите товар в каталоге, нажмите «Купить», выберите способ оплаты и отправьте заказ владельцу. Оплата и выдача происходят через владельца.", shopKeyboard);
    }

    return new Response("ok");
  }
};
