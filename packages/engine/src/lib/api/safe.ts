export async function safeApi<T>(request: Promise<T>, fallback: T): Promise<T> {
  try {
    return await request;
  } catch (error) {
    console.warn("API request failed", error);
    return fallback;
  }
}
