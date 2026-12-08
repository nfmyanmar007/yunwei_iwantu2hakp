const ALLOWED_EVENTS = new Set([
  "page_opened",
  "message_revealed",
  "response_sent",
  "location_shared",
  "location_city_shared",
  "location_skipped",
  "location_denied",
  "location_unavailable",
  "location_timeout"
]);
const ALLOWED_REACTIONS = new Set(["yes_smile", "of_course", "still_hurt", "need_time"]);

function clean(value, max = 100) {
  return String(value || "").replace(/[^a-zA-Z0-9 .,_:/()+'!?-]/g, "").trim().slice(0, max);
}
function numberOrNull(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
function clientIp(req) {
  const raw = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "");
  const first = raw.split(",")[0].trim();
  if (!first || first.length > 64 || !/^[0-9a-fA-F:.]+$/.test(first)) return null;
  return first;
}

function cityName(value) {
  return String(value || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N} .'’()-]/gu, "").trim().slice(0, 100) || null;
}

// Only ever called when the visitor has actively tapped "Share my city" —
// never on page load, and never alongside GPS sharing.
async function cityFromIp(req) {
  if (process.env.VERCEL === "1" && req.headers["x-vercel-ip-city"]) {
    try {
      const city = cityName(decodeURIComponent(req.headers["x-vercel-ip-city"]));
      if (city) return {
        city,
        region: clean(req.headers["x-vercel-ip-country-region"], 100) || null,
        country: clean(req.headers["x-vercel-ip-country"], 20) || null
      };
    } catch {
      // Fall back when the city header contains invalid percent encoding.
    }
  }
  const ip = clientIp(req);
  if (!ip) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const response = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      headers: { "User-Agent": "October28BirthdayLink/1.0" }, signal: controller.signal
    });
    clearTimeout(timer);
    if (!response.ok) return null;
    const data = await response.json();
    if (data?.error) return null;
    const result = {
      city: cityName(data.city),
      region: clean(data.region_code || data.region, 100) || null,
      country: clean(data.country_code || data.country, 20) || null
    };
    return result.city || result.region || result.country ? result : null;
  } catch (_) { return null; }
}

async function insertRow(supabaseUrl, key, payload) {
  const response = await fetch(`${supabaseUrl}/rest/v1/apology_visits`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(payload)
  });
  const detail = response.ok ? "" : await response.text().catch(() => "");
  return { ok: response.ok, status: response.status, detail };
}

// Simple in-memory rate limit per IP. Resets if the function cold-starts,
// which is acceptable for a one-off personal page like this.
const hits = new Map();
function rateLimited(req) {
  const ip = clientIp(req) || "unknown";
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxHits = 20;
  const record = hits.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > record.resetAt) { record.count = 0; record.resetAt = now + windowMs; }
  record.count += 1;
  hits.set(ip, record);
  return record.count > maxHits;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  if (rateLimited(req)) return res.status(429).json({ ok: false, error: "Too many requests." });

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return res.status(503).json({ ok: false, error: "Tracking is not configured." });

  const linkId = clean(req.body?.linkId || "christmas-2026-new-year-2027", 80).replace(/ /g, "");
  const eventType = clean(req.body?.eventType || "", 40).replace(/ /g, "");
  const reaction = clean(req.body?.reaction || "", 40).replace(/ /g, "");
  const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 500) || null : null;
  const browserTimezone = clean(req.body?.browserTimezone || "", 100) || null;
  const browserLanguage = clean(req.body?.browserLanguage || "", 40) || null;
  const gpsLatitude = numberOrNull(req.body?.gpsLatitude, -90, 90);
  const gpsLongitude = numberOrNull(req.body?.gpsLongitude, -180, 180);
  const gpsAccuracy = numberOrNull(req.body?.gpsAccuracy, 0, 100000);

  if (eventType === "country_submitted") {
    const country = req.body?.country;
    if (!linkId || typeof country !== "string" || !country.trim() || country.length > 80) {
      return res.status(400).json({ ok: false, error: "Enter a country name." });
    }
    // Reuse the existing location row type while storing only the visitor's own text.
    try {
      const result = await insertRow(supabaseUrl, serviceRoleKey, {
        link_id: linkId, event_type: "location_city_shared", country: country.trim()
      });
      return res.status(result.ok ? 200 : 500).json({ ok: result.ok, stored: result.ok });
    } catch {
      return res.status(500).json({ ok: false, stored: false });
    }
  }

  if (!linkId || !ALLOWED_EVENTS.has(eventType)) return res.status(400).json({ ok: false, error: "Invalid event." });
  if (eventType === "response_sent" && reaction && !ALLOWED_REACTIONS.has(reaction)) {
    return res.status(400).json({ ok: false, error: "Invalid reaction." });
  }
  if (eventType === "location_shared" && (gpsLatitude === null || gpsLongitude === null)) {
    return res.status(400).json({ ok: false, error: "Invalid location." });
  }

  const cityGeo = eventType === "location_city_shared" ? await cityFromIp(req) : null;

  if (eventType === "location_city_shared" && !cityGeo) return res.status(422).json({ ok: false, stored: false });

  const locationPermission = eventType === "location_shared" ? "granted_gps"
    : eventType === "location_city_shared" ? "granted_city"
    : eventType === "location_skipped" ? "skipped"
    : eventType === "location_denied" ? "denied"
    : eventType === "location_unavailable" ? "unavailable"
    : eventType === "location_timeout" ? "timeout"
    : null;

  const fullPayload = {
    link_id: linkId,
    event_type: eventType,
    city: cityGeo?.city || null,
    region: cityGeo?.region || null,
    country: cityGeo?.country || null,
    browser_timezone: browserTimezone,
    browser_language: browserLanguage,
    gps_latitude: eventType === "location_shared" ? gpsLatitude : null,
    gps_longitude: eventType === "location_shared" ? gpsLongitude : null,
    gps_accuracy: eventType === "location_shared" ? gpsAccuracy : null,
    location_permission: locationPermission,
    message: (eventType === "response_sent" || eventType === "message_revealed") ? message : null
  };
  if (eventType === "response_sent" && reaction) fullPayload.reaction = reaction;

  try {
    let result = await insertRow(supabaseUrl, serviceRoleKey, fullPayload);
    if (!result.ok && !message && eventType !== "location_shared" && eventType !== "location_city_shared") {
      // Older schema without the newest columns yet — degrade gracefully.
      const minimal = { link_id: linkId, event_type: eventType };
      if (eventType === "response_sent" && reaction) minimal.reaction = reaction;
      result = await insertRow(supabaseUrl, serviceRoleKey, minimal);
    }
    if (!result.ok) {
      return res.status(500).json({
        ok: false,
        error: eventType === "response_sent" ? "Your answer could not be saved. Please try again." : "Visit analytics could not be saved."
      });
    }
    return res.status(200).json({ ok: true, stored: true });
  } catch (_) {
    return res.status(500).json({ ok: false, error: "Tracking request failed." });
  }
};
