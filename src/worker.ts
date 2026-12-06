interface Env {
  BREVO_API_KEY: string
  ASSETS: {
    fetch(request: Request): Promise<Response>
  }
}

const SUPABASE_URL = "https://otlkovfttgumgquxwsns.supabase.co"
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_CrcehPHr3kMOB7itq8zHow_rOXT8W3E"
const NEWSLETTER_LIST_ID = 3

function json(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}

async function verifyAdministrator(request: Request): Promise<boolean> {
  const authorization = request.headers.get("Authorization")
  if (!authorization?.startsWith("Bearer ")) return false

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": authorization,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: "{}",
    })
    if (!response.ok) return false
    return await response.json() === true
  } catch {
    return false
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === "/api/admin/newsletter-stats") {
      if (request.method !== "GET") {
        return json({ ok: false, message: "Method not allowed." }, 405)
      }

      const authorised = await verifyAdministrator(request)
      if (!authorised) {
        return json({ ok: false, message: "Administrator access is required." }, 403)
      }
      if (!env.BREVO_API_KEY) {
        return json({ ok: false, message: "Newsletter service is not configured." }, 503)
      }

      try {
        const limit = 500
        const maxPages = 20
        let offset = 0
        let total = 0
        let active = 0
        let unsubscribed = 0
        let addedLast30Days = 0
        const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
        let complete = true

        for (let page = 0; page < maxPages; page++) {
          const brevoUrl = new URL(`https://api.brevo.com/v3/contacts/lists/${NEWSLETTER_LIST_ID}/contacts`)
          brevoUrl.searchParams.set("limit", String(limit))
          brevoUrl.searchParams.set("offset", String(offset))
          brevoUrl.searchParams.set("sort", "desc")

          const response = await fetch(brevoUrl, {
            headers: { "api-key": env.BREVO_API_KEY, "Accept": "application/json" },
          })

          if (!response.ok) {
            console.error("Brevo newsletter analytics request failed:", response.status, await response.text())
            return json({ ok: false, message: "We could not load newsletter analytics." }, 502)
          }

          const result = await response.json() as {
            count?: number
            contacts?: Array<{
              createdAt?: string
              emailBlacklisted?: boolean
              listUnsubscribed?: number[]
            }>
          }
          total = result.count || 0
          const contacts = result.contacts || []

          for (const contact of contacts) {
            const isUnsubscribed = Boolean(contact.emailBlacklisted) || (contact.listUnsubscribed || []).includes(NEWSLETTER_LIST_ID)
            if (isUnsubscribed) unsubscribed++
            else active++

            if (contact.createdAt) {
              const createdAt = new Date(contact.createdAt).getTime()
              if (Number.isFinite(createdAt) && createdAt >= cutoff) addedLast30Days++
            }
          }

          offset += contacts.length
          if (offset >= total || contacts.length === 0) break
          if (page === maxPages - 1) complete = false
        }

        return json({ ok: true, total, active, unsubscribed, addedLast30Days, complete })
      } catch (error) {
        console.error("Newsletter analytics request failed:", error)
        return json({ ok: false, message: "Connection problem loading newsletter analytics." }, 502)
      }
    }

    if (url.pathname === "/api/admin/newsletter") {
      if (request.method !== "GET") {
        return json({ ok: false, message: "Method not allowed." }, 405)
      }

      const authorised = await verifyAdministrator(request)
      if (!authorised) {
        return json({ ok: false, message: "Administrator access is required." }, 403)
      }
      if (!env.BREVO_API_KEY) {
        return json({ ok: false, message: "Newsletter service is not configured." }, 503)
      }

      const requestedOffset = Number(url.searchParams.get("offset") || "0")
      const offset = Number.isFinite(requestedOffset) ? Math.max(0, Math.floor(requestedOffset)) : 0
      const limit = 100

      try {
        const brevoUrl = new URL(`https://api.brevo.com/v3/contacts/lists/${NEWSLETTER_LIST_ID}/contacts`)
        brevoUrl.searchParams.set("limit", String(limit))
        brevoUrl.searchParams.set("offset", String(offset))
        brevoUrl.searchParams.set("sort", "desc")

        const response = await fetch(brevoUrl, {
          headers: {
            "api-key": env.BREVO_API_KEY,
            "Accept": "application/json",
          },
        })

        if (!response.ok) {
          console.error("Brevo newsletter list request failed:", response.status, await response.text())
          return json({ ok: false, message: "We could not load newsletter subscribers. Please try again." }, 502)
        }

        const result = await response.json() as {
          count?: number
          contacts?: Array<{
            id: number
            email: string
            createdAt?: string
            modifiedAt?: string
            emailBlacklisted?: boolean
            listUnsubscribed?: number[]
          }>
        }

        const contacts = (result.contacts || []).map(contact => ({
          id: contact.id,
          email: contact.email,
          createdAt: contact.createdAt || null,
          unsubscribed: Boolean(contact.emailBlacklisted) || (contact.listUnsubscribed || []).includes(NEWSLETTER_LIST_ID),
        }))

        return json({
          ok: true,
          contacts,
          total: result.count || 0,
          offset,
          limit,
        })
      } catch (error) {
        console.error("Newsletter admin request failed:", error)
        return json({ ok: false, message: "Connection problem. Please try again." }, 502)
      }
    }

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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
          includeListIds: [NEWSLETTER_LIST_ID],
          templateId: 1,
          redirectionUrl: "https://app.knowmint.workers.dev/",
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
