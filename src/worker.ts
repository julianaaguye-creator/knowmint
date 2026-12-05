interface Env {
  BREVO_API_KEY: string
  ASSETS: {
    fetch(request: Request): Promise<Response>
  }
}

function json(data: { ok: boolean; message?: string }, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname !== "/api/subscribe") {
      return env.ASSETS.fetch(request)
    }

    if (request.method !== "POST") {
      return json({ ok: false, message: "Method not allowed." }, 405)
    }

    let body: { email?: unknown }
    try {
      body = await request.json() as { email?: unknown }
    } catch {
      return json({ ok: false, message: "Please enter a valid email address." }, 400)
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return json({ ok: false, message: "Please enter a valid email address." }, 400)
    }

    if (!env.BREVO_API_KEY) {
      return json({ ok: false, message: "Newsletter sign-up is temporarily unavailable. Please try again later." }, 503)
    }

    try {
      const brevoResponse = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
        method: "POST",
        headers: {
          "api-key": env.BREVO_API_KEY,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          email,
          includeListIds: [3],
          templateId: 1,
          redirectionUrl: "https://knowmint.davidsokoga.workers.dev/",
        }),
      })

      if (!brevoResponse.ok) {
        console.error("Brevo double opt-in request failed:", brevoResponse.status, await brevoResponse.text())
        return json({ ok: false, message: "We couldn't send your confirmation email just now. Please try again shortly." }, 502)
      }

      return json({ ok: true })
    } catch (error) {
      console.error("Newsletter double opt-in request failed:", error)
      return json({ ok: false, message: "Connection problem. Please try again shortly." }, 502)
    }
  },
}
