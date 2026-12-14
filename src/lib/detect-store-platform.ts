import { normalizeStoreUrl } from "./demo-booking";

/** Asks our platform checker what a store is built on. Throws if the check itself fails. */
export async function detectStorePlatform(url: string, signal?: AbortSignal): Promise<{ platform: string }> {
  const response = await fetch("https://huyoveugeexdhyqhawvq.supabase.co/functions/v1/detect-store-platform", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1eW92ZXVnZWV4ZGh5cWhhd3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0NjUyMDMsImV4cCI6MjA4ODA0MTIwM30.NDbox6KeRJ9FG_TGc6f5yjolaqh51KClrXlP6afFByg", Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1eW92ZXVnZWV4ZGh5cWhhd3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0NjUyMDMsImV4cCI6MjA4ODA0MTIwM30.NDbox6KeRJ9FG_TGc6f5yjolaqh51KClrXlP6afFByg" },
    body: JSON.stringify({ url: normalizeStoreUrl(url) }),
    signal,
  });
  if (!response.ok) throw new Error("Platform check failed");
  return response.json();
}
