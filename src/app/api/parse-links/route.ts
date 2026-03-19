import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { text } = await request.json();

  if (!text?.trim()) {
    return NextResponse.json({ error: "文本内容不能为空" }, { status: 400 });
  }

  const apiUrl = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (!apiUrl || !apiKey || !model) {
    return NextResponse.json({ error: "AI API 未配置，请设置 AI_API_URL、AI_API_KEY、AI_MODEL 环境变量" }, { status: 500 });
  }

  try {
    const res = await fetch(`${apiUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: `你是一个链接信息提取助手。请从以下文本中提取所有链接信息，返回 JSON 数组。
每个链接包含：name（名称）、url（完整URL）、description（简短描述，没有则为空字符串）。
只返回 JSON 数组，不要其他内容。

文本内容：
${text}`,
          },
        ],
        temperature: 0,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: `AI API 调用失败: ${err}` }, { status: 502 });
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content?.trim() || "[]";

    // 提取 JSON 数组（兼容 markdown 代码块包裹）
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json({ links: [] });
    }

    const links = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ links });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "未知错误";
    return NextResponse.json({ error: `解析失败: ${message}` }, { status: 500 });
  }
}
