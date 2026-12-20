export class Tags {
  private constructor(private readonly tags: readonly string[]) {}

  static empty(): Tags {
    return new Tags([]);
  }

  static from(rawTags: readonly string[]): Tags {
    const trimmed = rawTags.map(tag => tag.trim()).filter(tag => tag !== "");
    const deduped: string[] = [];
    for (const tag of trimmed) {
      if (!deduped.includes(tag)) {
        deduped.push(tag);
      }
    }
    return new Tags(deduped);
  }

  get values(): readonly string[] {
    return this.tags;
  }

  containsAnyOf(wantedTags: readonly string[]): boolean {
    if (wantedTags.length === 0) {
      return false;
    }
    return wantedTags.some(wanted => this.tags.includes(wanted));
  }
}
