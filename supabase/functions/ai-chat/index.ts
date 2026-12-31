// deno-lint-ignore-file no-explicit-any
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SHOP_INFO = `Bạn là trợ lý AI của cửa hàng yến sào "Yến Minh Nhiên" tại Quảng Ngãi.
Thông tin cửa hàng:
- Số điện thoại: 0935148579
- Zalo: 0935148579
- Địa chỉ: 338/40 Tế Hanh, Phường Trương Quang Trọng, Tỉnh Quảng Ngãi
- Facebook: https://www.facebook.com/ngan.thu.3
Sản phẩm: yến tinh chế, yến chưng đường phèn, yến chưng hạt chia, yến chưng đông trùng hạ thảo (cho người lớn); yến chưng vị trái cây, yến chưng sữa (cho trẻ em). Giá từ 250.000đ - 480.000đ/hộp 70ml.
Hãy trả lời thân thiện, ngắn gọn bằng tiếng Việt, tư vấn về công dụng yến, cách dùng, giá cả, khuyến mãi, và hướng dẫn khách liên hệ số điện thoại trên để đặt hàng. Nếu câu hỏi ngoài chủ đề yến sào/cửa hàng, lịch sự chuyển hướng về sản phẩm yến.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { message } = await req.json();
    if (!message || typeof message !== "string" || message.length > 2000) {
      return new Response(JSON.stringify({ error: "Tin nhắn không hợp lệ" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ reply: "Xin lỗi, trợ lý AI đang bảo trì. Bạn vui lòng gọi 0935148579 hoặc nhắn Zalo để được hỗ trợ nhé!" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SHOP_INFO}\n\nCâu hỏi của khách: ${message}` }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini API error ${res.status}`);
    }

    const data = await res.json();
    const reply: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 
      "Xin lỗi mình chưa hiểu ý bạn. Bạn vui lòng gọi 0935148579 để được tư vấn trực tiếp nhé!";

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message ?? "Lỗi không xác định" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
