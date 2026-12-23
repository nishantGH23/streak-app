export async function groqChat(system: string, input: string, json = false): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is missing");

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: system },
        { role: "user", content: input },
      ],
      reasoning_effort: "low",
      ...(json && { response_format: { type: "json_object" } }),
    }),
  });

  if (!response.ok) throw new Error(`Groq request failed (HTTP ${response.status})`);
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("Empty Groq response");
  return content.trim();
}
