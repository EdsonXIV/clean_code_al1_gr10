import { CurrentUser } from "../../domain/ports/CurrentUser";
import { UserId } from "../../domain/user/UserId";

export const DEFAULT_USER_ID: UserId = "00000000-0000-4000-8000-000000000001";

export class FixedCurrentUser implements CurrentUser {
  constructor(private readonly userId: UserId = DEFAULT_USER_ID) {}

  id(): UserId {
    return this.userId;
  }
}
