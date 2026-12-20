import cors from "cors";
import express, { Express } from "express";
import { CreateCard } from "../../application/CreateCard";
import { EvaluateMeasure } from "../../application/EvaluateMeasure";
import { ListCards } from "../../application/ListCards";
import { ListMetrics } from "../../application/ListMetrics";
import { ReviewCard } from "../../application/ReviewCard";
import { StartReviewSession } from "../../application/StartReviewSession";
import { cardRoutes } from "./cardRoutes";
import { errorHandler } from "./errorHandler";
import { metricRoutes } from "./metricRoutes";
import { reviewSessionRoutes } from "./reviewSessionRoutes";

export interface UseCases {
  readonly listMetrics: ListMetrics;
  readonly createCard: CreateCard;
  readonly listCards: ListCards;
  readonly startReviewSession: StartReviewSession;
  readonly evaluateMeasure: EvaluateMeasure;
  readonly reviewCard: ReviewCard;
}

export function createApp(useCases: UseCases): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(metricRoutes(useCases.listMetrics));
  app.use(cardRoutes(useCases));
  app.use(reviewSessionRoutes(useCases.startReviewSession));
  app.use(errorHandler);
  return app;
}
