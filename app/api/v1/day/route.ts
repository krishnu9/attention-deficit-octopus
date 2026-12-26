import { badRequest, getUserId, unauthorized } from "@/lib/api-auth";
import { dayContext } from "@/lib/data";
import { isDate, isTimeZone } from "@/lib/validation";

/** Reads a day without creating a plan for it. */
export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) return unauthorized();

  const query = new URL(request.url).searchParams;
  const date = query.get("date");
  if (!isDate(date)) return badRequest("date is required (YYYY-MM-DD)");
  // The app sends the device's zone, because its date comes from the device.
  const zone = query.get("timeZone") ?? undefined;
  if (zone !== undefined && !isTimeZone(zone)) {
    return badRequest("timeZone is invalid");
  }
  return Response.json(await dayContext(userId, date, zone));
}
