const API_URL = process.env.API_URL ?? "http://localhost:3000";

export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    }
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return {
    response,
    body,
    cookies: response.headers.getSetCookie?.() ?? []
  };
}

export function cookieHeader(cookies) {
  return cookies
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

/*Como testar 
TEST_EMAIL="usuario@email.com" \
TEST_PASSWORD="sua-senha" \
node --test server/tests/api.test.js*/