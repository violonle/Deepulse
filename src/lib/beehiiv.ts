const BEEHIIV_API_KEY = process.env.BEEHIIV_API_KEY || "";
const BEEHIIV_PUBLICATION_ID = process.env.BEEHIIV_PUBLICATION_ID || "";
const BASE_URL = "https://api.beehiiv.com/v2";

interface BeehiivPost {
  id: string;
  subject_line: string;
  status: string;
  publish_at?: string;
}

interface BeehiivSubscription {
  id: string;
  email: string;
  status: string;
}

async function beehiivRequest<T = unknown>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${BEEHIIV_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Beehiiv API error: ${res.status} - ${err}`);
  }

  return res.json() as T;
}

export async function createPost(subjectLine: string, html: string): Promise<BeehiivPost> {
  return beehiivRequest("POST", `/publications/${BEEHIIV_PUBLICATION_ID}/posts`, {
    type: "broadcast",
    subject_line: subjectLine,
    html: html,
    status: "draft",
  });
}

export async function publishPost(postId: string): Promise<BeehiivPost> {
  return beehiivRequest("POST", `/publications/${BEEHIIV_PUBLICATION_ID}/posts/${postId}/publish`);
}

export async function schedulePost(postId: string, publishAt: string): Promise<BeehiivPost> {
  return beehiivRequest("POST", `/publications/${BEEHIIV_PUBLICATION_ID}/posts/${postId}/publish`, {
    publish_at: publishAt,
  });
}

export async function addSubscriber(email: string): Promise<BeehiivSubscription> {
  return beehiivRequest("POST", `/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions`, {
    email,
    reactivate_existing: true,
  });
}

export async function removeSubscriber(email: string): Promise<BeehiivSubscription> {
  return beehiivRequest(
    "DELETE",
    `/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions/${encodeURIComponent(email)}`
  );
}
