import { InvalidLevelError } from "../errors/domainErrors";

export type LevelCode =
  | "LEVEL_1"
  | "LEVEL_2"
  | "LEVEL_3"
  | "LEVEL_4"
  | "LEVEL_5"
  | "LEVEL_6"
  | "STABILIZED";

export const REVIEW_DELAYS_IN_DAYS = [1, 2, 3, 5, 8, 13] as const;

const LEVEL_CODES: readonly LevelCode[] = [
  "LEVEL_1",
  "LEVEL_2",
  "LEVEL_3",
  "LEVEL_4",
  "LEVEL_5",
  "LEVEL_6",
  "STABILIZED"
];

const VALID_LEVEL_CODES = new Set<string>(LEVEL_CODES);

function isLevelCode(value: string): value is LevelCode {
  return VALID_LEVEL_CODES.has(value);
}

const NEXT_LEVEL: Record<LevelCode, LevelCode> = {
  LEVEL_1: "LEVEL_2",
  LEVEL_2: "LEVEL_3",
  LEVEL_3: "LEVEL_4",
  LEVEL_4: "LEVEL_5",
  LEVEL_5: "LEVEL_6",
  LEVEL_6: "STABILIZED",
  STABILIZED: "STABILIZED"
};

const PREVIOUS_LEVEL: Record<LevelCode, LevelCode> = {
  LEVEL_1: "LEVEL_1",
  LEVEL_2: "LEVEL_1",
  LEVEL_3: "LEVEL_2",
  LEVEL_4: "LEVEL_3",
  LEVEL_5: "LEVEL_4",
  LEVEL_6: "LEVEL_5",
  STABILIZED: "STABILIZED"
};

const NON_STABILIZED_DELAY = {
  LEVEL_1: REVIEW_DELAYS_IN_DAYS[0],
  LEVEL_2: REVIEW_DELAYS_IN_DAYS[1],
  LEVEL_3: REVIEW_DELAYS_IN_DAYS[2],
  LEVEL_4: REVIEW_DELAYS_IN_DAYS[3],
  LEVEL_5: REVIEW_DELAYS_IN_DAYS[4],
  LEVEL_6: REVIEW_DELAYS_IN_DAYS[5]
} satisfies Record<Exclude<LevelCode, "STABILIZED">, number>;

export class Level {
  private constructor(private readonly levelCode: LevelCode) {}

  static first(): Level {
    return new Level("LEVEL_1");
  }

  static fromCode(code: string): Level {
    if (!isLevelCode(code)) {
      throw new InvalidLevelError(code);
    }
    return new Level(code);
  }

  get code(): LevelCode {
    return this.levelCode;
  }

  isStabilized(): boolean {
    return this.levelCode === "STABILIZED";
  }

  delayInDays(): number {
    if (this.levelCode === "STABILIZED") {
      throw new Error("A stabilized level has no review delay");
    }
    return NON_STABILIZED_DELAY[this.levelCode];
  }

  next(): Level {
    return new Level(NEXT_LEVEL[this.levelCode]);
  }

  previous(): Level {
    return new Level(PREVIOUS_LEVEL[this.levelCode]);
  }

  equals(other: Level): boolean {
    return this.levelCode === other.levelCode;
  }
}
