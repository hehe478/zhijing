type AnalyzeResponseInput = {
  text: string;
  trackedBrand: string;
  aliases: string[];
  competitors: string[];
};

type AnalyzeResponseResult = {
  trackedBrandMentioned: boolean;
  firstMention: string | null;
  detectedBrands: string[];
};

type Candidate = {
  canonical: string;
  term: string;
};

export function analyzeResponse(
  input: AnalyzeResponseInput
): AnalyzeResponseResult {
  const candidates: Candidate[] = [
    { canonical: input.trackedBrand, term: input.trackedBrand },
    ...input.aliases.map((alias) => ({
      canonical: input.trackedBrand,
      term: alias
    })),
    ...input.competitors.map((brand) => ({
      canonical: brand,
      term: brand
    }))
  ];

  const earliestMatchByBrand = new Map<string, number>();

  for (const candidate of candidates) {
    const index = input.text.indexOf(candidate.term);

    if (index === -1) {
      continue;
    }

    const currentIndex = earliestMatchByBrand.get(candidate.canonical);

    if (currentIndex === undefined || index < currentIndex) {
      earliestMatchByBrand.set(candidate.canonical, index);
    }
  }

  const detectedBrands = [...earliestMatchByBrand.entries()]
    .sort((left, right) => left[1] - right[1])
    .map(([brand]) => brand);

  return {
    trackedBrandMentioned: earliestMatchByBrand.has(input.trackedBrand),
    firstMention: detectedBrands[0] ?? null,
    detectedBrands
  };
}
