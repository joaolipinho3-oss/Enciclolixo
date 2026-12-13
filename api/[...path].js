import application from "../server/src/application.js";

export default function handler(request, response) {
  request.url = request.url.replace(/^\/api(?=\/|$)/, "") || "/";
  return application(request, response);
}
