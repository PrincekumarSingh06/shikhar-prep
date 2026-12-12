// Firebase connection for Shikhar Prep.
//
// Fill in your own Firebase web config below (Firebase Console →
// Project settings → Your apps). The live Shikhar Prep deployment uses
// the owner's project "memories-prince"; no keys are committed here. That file registers an Android app
// (com.memories), so it carries no Web appId yet: apiKey, projectId,
// databaseURL, storageBucket and messagingSenderId are shared across
// platforms and are enough for Realtime Database access from the web.
// Registering a Web app in the Firebase Console will add an appId
// (needed for Analytics / App Check) and is the next step before
// switching sign-in to Firebase Authentication.
//
// All Shikhar Prep data lives under the "shikharPrep/" namespace so it
// never mixes with the project's other apps. Only public/catalog data
// syncs: resources, colleges, team, announcements, community posts and
// anonymous mock-score summaries. Profile emails and passwords are
// never sent to Firebase.

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_WEB_API_KEY",
  authDomain: "memories-prince.firebaseapp.com",
  databaseURL: "https://memories-prince-default-rtdb.firebaseio.com",
  projectId: "memories-prince",
  storageBucket: "memories-prince.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  // appId: pending Web app registration in the Firebase Console.
} as const;

export const FIREBASE_NAMESPACE = "shikharPrep";

const BASE = `${FIREBASE_CONFIG.databaseURL}/${FIREBASE_NAMESPACE}`;

export type FirebaseStatus = "checking" | "connected" | "offline";

export interface FirebaseConnection {
  app?: string;
  status?: string;
  projectId?: string;
  namespace?: string;
  connectedAt?: string;
}

async function fbFetch<T>(path: string, init?: RequestInit, query?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${BASE}/${path}.json${query ? `?${query}` : ""}`, {
      ...init,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`Firebase responded ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Reads the connection record; creates it on first contact. */
export async function firebaseEnsureConnection(): Promise<FirebaseConnection> {
  const existing = await fbFetch<FirebaseConnection | null>("connection");
  if (existing && existing.status === "connected") return existing;
  const record: FirebaseConnection = {
    app: "Shikhar Prep",
    status: "connected",
    projectId: FIREBASE_CONFIG.projectId,
    namespace: FIREBASE_NAMESPACE,
    connectedAt: new Date().toISOString(),
  };
  await fbFetch("connection", { method: "PUT", body: JSON.stringify(record) });
  return record;
}

export async function firebasePing(): Promise<{ status: FirebaseStatus; detail: string }> {
  try {
    const record = await firebaseEnsureConnection();
    return {
      status: "connected",
      detail: `Connected to ${FIREBASE_CONFIG.projectId} · ${FIREBASE_NAMESPACE}/ namespace${record.connectedAt ? ` · since ${new Date(record.connectedAt).toLocaleDateString()}` : ""}`,
    };
  } catch {
    return {
      status: "offline",
      detail: `Could not reach Firebase project ${FIREBASE_CONFIG.projectId}. The site keeps working locally and will retry.`,
    };
  }
}

/** Fire-and-forget mirror of a public record; never blocks the UI. */
export async function firebasePush(path: string, value: unknown): Promise<boolean> {
  try {
    await fbFetch(path, { method: "POST", body: JSON.stringify(value) });
    return true;
  } catch {
    return false;
  }
}

export interface CatalogSync {
  resources: unknown[];
  questions: unknown[];
  colleges: unknown[];
  team: unknown[];
  announcements: unknown[];
}

const byId = (rows: unknown[]): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  rows.forEach((row, i) => {
    const id = (row as { id?: number | string } | null)?.id;
    out[String(id ?? i)] = row;
  });
  return out;
};

/** Publishes the public catalog under shikharPrep/catalog/. */
export async function firebaseSyncCatalog(catalog: CatalogSync): Promise<Record<string, number>> {
  const entries: [string, unknown[]][] = [
    ["resources", catalog.resources],
    ["questions", catalog.questions],
    ["colleges", catalog.colleges],
    ["team", catalog.team],
    ["announcements", catalog.announcements],
  ];
  const counts: Record<string, number> = {};
  for (const [name, rows] of entries) {
    await fbFetch(`catalog/${name}`, { method: "PUT", body: JSON.stringify(byId(rows)) });
    counts[name] = rows.length;
  }
  await fbFetch("catalog/meta", {
    method: "PUT",
    body: JSON.stringify({ syncedAt: new Date().toISOString(), counts, source: "Shikhar Prep admin" }),
  });
  return counts;
}

async function shallowCount(path: string): Promise<number | null> {
  try {
    const data = await fbFetch<Record<string, unknown> | null>(path, undefined, "shallow=true");
    if (!data) return 0;
    return Object.keys(data).length;
  } catch {
    return null;
  }
}

/** Live record counts read back from Firebase (null = unreachable). */
export async function firebaseCounts(): Promise<Record<string, number | null>> {
  const paths: Record<string, string> = {
    resources: "catalog/resources",
    questions: "catalog/questions",
    colleges: "catalog/colleges",
    team: "catalog/team",
    announcements: "announcements",
    communityPosts: "communityPosts",
    mockAttempts: "mockAttempts",
  };
  const out: Record<string, number | null> = {};
  await Promise.all(
    Object.entries(paths).map(async ([label, path]) => {
      out[label] = await shallowCount(path);
    }),
  );
  return out;
}
