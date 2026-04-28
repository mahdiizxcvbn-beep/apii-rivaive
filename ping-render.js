module.exports = async (req, res) => {
  const cronSecret =
    process.env.CRON_SECRET || "scannersemplice-2026-miachiave-9X4Kp7L2";
  const providedSecret =
    req.headers["x-cron-secret"] || req.query.secret || "";

  if (cronSecret && providedSecret !== cronSecret) {
    return res.status(401).json({ ok: false, error: "unauthorized" });
  }

  const targetUrl =
    process.env.RENDER_PING_URL ||
    "https://api-hallay-2.onrender.com/api/history";
  const apiKey =
    process.env.RENDER_API_KEY || "scannersemplice-2026-miachiave-9X4Kp7L2";

  if (!targetUrl) {
    return res.status(500).json({ ok: false, error: "missing RENDER_PING_URL" });
  }

  try {
    const headers = {};
    if (apiKey) {
      headers["X-API-Key"] = apiKey;
    }

    const response = await fetch(targetUrl, {
      method: "GET",
      headers,
    });

    const text = await response.text();

    return res.status(200).json({
      ok: response.ok,
      status: response.status,
      targetUrl,
      bodyPreview: text.slice(0, 300),
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      targetUrl,
    });
  }
};
