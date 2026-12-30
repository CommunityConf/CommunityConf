import { registration } from "../../lib/registration";
export function GET() {
  return Response.redirect(registration, 307);
}
