import { describe, expect, it } from "vitest";
import { SequentialIdGenerator } from "./SequentialIdGenerator";

describe("SequentialIdGenerator", () => {
  it("generates numbered ids in sequence", () => {
    const idGenerator = new SequentialIdGenerator();

    const generatedIds = [idGenerator.generate(), idGenerator.generate(), idGenerator.generate()];

    expect(generatedIds).toEqual(["id-1", "id-2", "id-3"]);
  });
});
