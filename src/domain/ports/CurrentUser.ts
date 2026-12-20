import { UserId } from "../user/UserId";

export interface CurrentUser {
  id(): UserId;
}
