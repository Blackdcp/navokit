import { NextResponse } from "next/server";
import { createRateLimiter, isSameSiteGet } from "@/lib/requestGuard";

export const maxDuration = 30;
export const dynamic = "force-dynamic";

const VIDEO_ID_PATTERN = /^video_[A-Za-z0-9+/=_-]{4,500}$/;
const PROVIDER_VIDEO_PATH = /^\/videos\/agnes-video-v2\.0\/(\d{4}\/\d{2}\/\d{2}\/[A-Za-z0-9._-]+)$/;
const consumeStatusPoll = createRateLimiter({ max: 120, windowMs: 10 * 60 * 1000 });

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function toPublicVideoUrl(value: unknown) {
  if (typeof value !== "string" || !value) return null;

  try {
    const url = new URL(value);
    const match = url.pathname.match(PROVIDER_VIDEO_PATH);
    if (!match || match[1].includes("..")) return null;
    return `/assets/video/${match[1]}`;
  } catch {
    const match = value.match(PROVIDER_VIDEO_PATH);
    if (!match || match[1].includes("..")) return null;
    return `/assets/video/${match[1]}`;
  }
}

export async function GET(request: Request) {
  try {
    if (!isSameSiteGet(request)) {
      return json({ error: "Cross-site requests are not allowed." }, 403);
    }

    const videoId = new URL(request.url).searchParams.get("video_id") ?? "";
    if (!VIDEO_ID_PATTERN.test(videoId)) {
      return json({ error: "Invalid video ID." }, 400);
    }

    const apiKey = process.env.AGNES_API_KEY;
    if (!apiKey) {
      return json(
        { error: "Video generation is temporarily unavailable." },
        503,
      );
    }

    const rate = consumeStatusPoll(request);
    if (!rate.allowed) {
      return json(
        { error: "Too many status requests. Please wait a moment." },
        429,
        { "Retry-After": String(rate.retryAfter) },
      );
    }

    const endpoint = new URL("https://apihub.agnes-ai.com/agnesapi");
    endpoint.searchParams.set("video_id", videoId);
    endpoint.searchParams.set("model_name", "agnes-video-v2.0");

    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
      console.error("Agnes video status failed", {
        status: response.status,
        providerError: data?.error?.message ?? data?.error ?? null,
      });
      const status = response.status === 404 ? 404 : response.status === 503 ? 503 : 502;
      return json(
        { error: status === 404 ? "Video task not found." : "Unable to check video status." },
        status,
      );
    }

    const status = ["queued", "in_progress", "completed", "failed"].includes(data.status)
      ? data.status
      : "in_progress";

    return json({
      status,
      progress: Math.max(0, Math.min(100, Number(data.progress) || 0)),
      videoUrl: status === "completed" ? toPublicVideoUrl(data.remixed_from_video_id) : null,
      seconds: data.seconds ?? null,
      size: data.size ?? null,
      error: status === "failed" ? "Video generation failed. Try a different prompt." : null,
    }, 200);
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    console.error("Agnes video status exception", error);
    return json(
      { error: timedOut ? "Status check timed out." : "Unable to check video status." },
      timedOut ? 504 : 500,
    );
  }
}
