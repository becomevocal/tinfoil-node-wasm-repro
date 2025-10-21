import { TinfoilAI } from "tinfoil";

export default {
  async fetch(request, env, ctx) {
    if (typeof process !== "undefined") {
      process.env = process.env || {};
      if (!process.env.TINFOIL_API_KEY && env.TINFOIL_API_KEY) {
        process.env.TINFOIL_API_KEY = env.TINFOIL_API_KEY;
      }
    }

    try {
      const client = new TinfoilAI({
        apiKey:
          (typeof process !== "undefined" && process.env?.TINFOIL_API_KEY) ||
          env.TINFOIL_API_KEY ||
          "dummy-api-key"
      });

      // Your call shape: chat.completions.create(...)
      const response = await client.chat.completions.create({
        model: "llama3-3-70b",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that provides detailed explanations."
          },
          {
            role: "user",
            content:
              "What are the key differences between renewable and non-renewable energy sources?"
          }
        ],
        temperature: 0.8
      });

      return new Response(
        JSON.stringify(
          { ok: true, text: response.choices?.[0]?.message?.content ?? null },
          null,
          2
        ),
        { headers: { "content-type": "application/json" } }
      );
    } catch (e) {
      // This is where Workers will throw:
      // "WebAssembly.instantiate(): Wasm code generation disallowed by embedder"

      console.log("Error caught in worker:", e);

      return new Response(
        JSON.stringify(
          {
            ok: false,
            name: e?.name,
            message: e?.message,
            stack: e?.stack
          },
          null,
          2
        ),
        { status: 500, headers: { "content-type": "application/json" } }
      );
    }
  }
};
