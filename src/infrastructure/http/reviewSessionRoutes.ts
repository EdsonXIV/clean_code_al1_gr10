import { Router } from "express";
import { StartReviewSession } from "../../application/StartReviewSession";
import { CalendarDay } from "../../domain/time/CalendarDay";
import { optionalString } from "./requestParsing";
import { toReviewSessionResponse } from "./responseMapping";

const HTTP_CREATED = 201;

export function reviewSessionRoutes(startReviewSession: StartReviewSession): Router {
  const router = Router();
  router.post("/review-sessions", async (request, response) => {
    const requestedDay = parseRequestedDay(request.body);
    const startedSession = await startReviewSession.execute(requestedDay);
    response.status(HTTP_CREATED).json(toReviewSessionResponse(startedSession));
  });
  return router;
}

function parseRequestedDay(body: unknown): CalendarDay | undefined {
  const date = optionalString(body, "date");
  if (date === undefined) {
    return undefined;
  }
  return CalendarDay.fromIsoString(date);
}
