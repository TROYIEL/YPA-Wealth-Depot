export const cmsKinds = ["news", "event", "offer", "ad", "staff"] as const;

export function sanitizeContent(body: Record<string, unknown>) {
  const text = (key: string, max: number) => typeof body[key] === "string" ? body[key].trim().slice(0, max) : "";
  const candidateUrl = text("url", 500);
  const url = (candidateUrl.startsWith("/") && !candidateUrl.startsWith("//")) || /^https?:\/\//i.test(candidateUrl) ? candidateUrl : "";
  return {
    kind: text("kind", 20),
    title: text("title", 180),
    summary: text("summary", 500),
    body: text("body", 10000),
    imageId: text("imageId", 36),
    eventDate: text("eventDate", 40),
    location: text("location", 180),
    role: text("role", 120),
    email: text("email", 254),
    url,
    published: body.published === true,
  };
}
