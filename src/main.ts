import { CreateCard } from "./application/CreateCard";
import { EvaluateMeasure } from "./application/EvaluateMeasure";
import { ListCards } from "./application/ListCards";
import { ListMetrics } from "./application/ListMetrics";
import { ReviewCard } from "./application/ReviewCard";
import { StartReviewSession } from "./application/StartReviewSession";
import { SystemClock } from "./infrastructure/clock/SystemClock";
import { createApp, UseCases } from "./infrastructure/http/createApp";
import { RandomIdGenerator } from "./infrastructure/identity/RandomIdGenerator";
import { createInitialCards } from "./infrastructure/persistence/initialCards";
import { InMemoryCardRepository } from "./infrastructure/persistence/InMemoryCardRepository";
import { InMemoryReviewSessionRepository } from "./infrastructure/persistence/InMemoryReviewSessionRepository";
import { FixedCurrentUser } from "./infrastructure/user/FixedCurrentUser";

const DEFAULT_PORT = 8080;

function createUseCases(): UseCases {
  const clock = new SystemClock();
  const currentUser = new FixedCurrentUser();
  const idGenerator = new RandomIdGenerator();
  const cards = new InMemoryCardRepository(
    createInitialCards(clock.today(), currentUser.id(), idGenerator)
  );
  const sessions = new InMemoryReviewSessionRepository();
  return {
    listMetrics: new ListMetrics(),
    createCard: new CreateCard(cards, currentUser, idGenerator),
    listCards: new ListCards(cards, currentUser),
    startReviewSession: new StartReviewSession(cards, sessions, currentUser, clock),
    evaluateMeasure: new EvaluateMeasure(cards, currentUser),
    reviewCard: new ReviewCard(cards, sessions, currentUser)
  };
}

const port = Number(process.env.PORT ?? DEFAULT_PORT);

createApp(createUseCases()).listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
