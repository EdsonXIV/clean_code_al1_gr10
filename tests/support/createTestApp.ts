import type { Express } from "express";
import { CreateCard } from "../../src/application/CreateCard";
import { EvaluateMeasure } from "../../src/application/EvaluateMeasure";
import { ListCards } from "../../src/application/ListCards";
import { ListMetrics } from "../../src/application/ListMetrics";
import { ReviewCard } from "../../src/application/ReviewCard";
import { StartReviewSession } from "../../src/application/StartReviewSession";
import { Card } from "../../src/domain/card/Card";
import { CalendarDay } from "../../src/domain/time/CalendarDay";
import { createApp } from "../../src/infrastructure/http/createApp";
import { InMemoryCardRepository } from "../../src/infrastructure/persistence/InMemoryCardRepository";
import { InMemoryReviewSessionRepository } from "../../src/infrastructure/persistence/InMemoryReviewSessionRepository";
import { FixedCurrentUser } from "../../src/infrastructure/user/FixedCurrentUser";
import { FixedClock } from "./FixedClock";
import { SequentialIdGenerator } from "./SequentialIdGenerator";

export const TEST_TODAY = CalendarDay.fromIsoString("2026-12-20");

export interface TestApp {
  readonly app: Express;
  readonly clock: FixedClock;
}

export function createTestApp(initialCards: readonly Card[] = []): TestApp {
  const cards = new InMemoryCardRepository(initialCards);
  const sessions = new InMemoryReviewSessionRepository();
  const currentUser = new FixedCurrentUser();
  const clock = new FixedClock(TEST_TODAY);
  const app = createApp({
    listMetrics: new ListMetrics(),
    createCard: new CreateCard(cards, currentUser, new SequentialIdGenerator()),
    listCards: new ListCards(cards, currentUser),
    startReviewSession: new StartReviewSession(cards, sessions, currentUser, clock),
    evaluateMeasure: new EvaluateMeasure(cards, currentUser),
    reviewCard: new ReviewCard(cards, sessions, currentUser)
  });
  return { app, clock };
}
