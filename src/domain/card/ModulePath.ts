import { EmptyModulePathError } from "../errors/domainErrors";

export class ModulePath {
  private constructor(private readonly path: string) {}

  static of(rawPath: string): ModulePath {
    const trimmed = rawPath.trim();
    if (trimmed === "") {
      throw new EmptyModulePathError();
    }
    return new ModulePath(trimmed);
  }

  get value(): string {
    return this.path;
  }
}
