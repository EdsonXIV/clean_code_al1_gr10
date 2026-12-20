import { RequestHandler, Router } from "express";
import { CreateCard, CreateCardCommand } from "../../application/CreateCard";
import { EvaluateMeasure } from "../../application/EvaluateMeasure";
import { ListCards } from "../../application/ListCards";
import { ReviewCard, ReviewCardCommand } from "../../application/ReviewCard";
import { CardId } from "../../domain/card/CardId";
import {
  optionalBoolean,
  optionalStringArray,
  parseTagsQuery,
  requireNumber,
  requireString
} from "./requestParsing";
import {
  toCardResponse,
  toEvaluationResponse,
  toReviewOutcomeResponse
} from "./responseMapping";

const HTTP_CREATED = 201;
const DEFAULT_FORCE_CONFORMITY = false;

interface CardParams {
  readonly cardId: CardId;
}

interface CardUseCases {
  readonly createCard: CreateCard;
  readonly listCards: ListCards;
  readonly evaluateMeasure: EvaluateMeasure;
  readonly reviewCard: ReviewCard;
}

export function cardRoutes(useCases: CardUseCases): Router {
  const router = Router();
  router.get("/cards", listCardsHandler(useCases.listCards));
  router.post("/cards", createCardHandler(useCases.createCard));
  router.post("/cards/:cardId/evaluation", evaluateMeasureHandler(useCases.evaluateMeasure));
  router.patch("/cards/:cardId/review", reviewCardHandler(useCases.reviewCard));
  return router;
}

function listCardsHandler(listCards: ListCards): RequestHandler {
  return async (request, response) => {
    const cards = await listCards.execute(parseTagsQuery(request.query.tags));
    response.json(cards.map(toCardResponse));
  };
}

function createCardHandler(createCard: CreateCard): RequestHandler {
  return async (request, response) => {
    const card = await createCard.execute(toCreateCardCommand(request.body));
    response.status(HTTP_CREATED).json(toCardResponse(card));
  };
}

function evaluateMeasureHandler(evaluateMeasure: EvaluateMeasure): RequestHandler<CardParams> {
  return async (request, response) => {
    const measuredValue = requireNumber(request.body, "measuredValue");
    const evaluation = await evaluateMeasure.execute(request.params.cardId, measuredValue);
    response.json(toEvaluationResponse(evaluation));
  };
}

function reviewCardHandler(reviewCard: ReviewCard): RequestHandler<CardParams> {
  return async (request, response) => {
    const command = toReviewCardCommand(request.params.cardId, request.body);
    const outcome = await reviewCard.execute(command);
    response.json(toReviewOutcomeResponse(outcome));
  };
}

function toCreateCardCommand(body: unknown): CreateCardCommand {
  return {
    module: requireString(body, "module"),
    metricCode: requireString(body, "metric"),
    threshold: requireNumber(body, "threshold"),
    tags: optionalStringArray(body, "tags")
  };
}

function toReviewCardCommand(cardId: CardId, body: unknown): ReviewCardCommand {
  return {
    cardId,
    measuredValue: requireNumber(body, "measuredValue"),
    forceConformity: optionalBoolean(body, "forceConformity", DEFAULT_FORCE_CONFORMITY)
  };
}
