import { Level } from "../card/Level";
import { Evaluation } from "./Evaluation";

export interface ReviewResult {
  readonly evaluation: Evaluation;
  readonly previousLevel: Level;
  readonly waived: boolean;
}
