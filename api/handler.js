import application from "../server/src/application.js";

export default function handler(request, response) {
  const rewrittenUrl = new URL(request.url, "http://localhost");
  const route = rewrittenUrl.searchParams.get("__route");

  if (route) {
    rewrittenUrl.searchParams.delete("__route");
    request.url = `${route}${rewrittenUrl.search}`;
  }

  return application(request, response);
}
