export default async function handler(req, res) {
  // اجازه درخواست از سایت گالری خورشیدی
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      message: "Method not allowed"
    });
  }

  try {
    const { name, phone, address, items, total } = req.body || {};

    if (!name || !phone || !address || !items || !total) {
      return res.status(400).json({
        ok: false,
        message: "اطلاعات سفارش کامل نیست."
      });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      return res.status(500).json({
        ok: false,
        message: "تنظیمات تلگرام انجام نشده است."
      });
    }

    let message = "🔔 سفارش جدید گالری خورشیدی ☀️\n\n";

    message += `👤 نام: ${name}\n`;
    message += `📱 شماره تماس: ${phone}\n`;
    message += `📍 آدرس: ${address}\n\n`;

    message += "🛍️ محصولات:\n";

    items.forEach(item => {
      message += `• ${item.name} | ${item.variant} | ${item.qty} عدد | ${item.price}\n`;
    });

    message += `\n💰 جمع کل: ${total}`;
    message += "\n🚚 هزینه ارسال: رایگان";

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const telegramData = await telegramResponse.json();

    if (!telegramData.ok) {
      return res.status(500).json({
        ok: false,
        message: "ارسال سفارش به تلگرام انجام نشد."
      });
    }

    return res.status(200).json({
      ok: true,
      message: "سفارش با موفقیت ارسال شد."
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      ok: false,
      message: "خطایی در ثبت سفارش رخ داد."
    });
  }
}
