
export interface PerfumeInfo {
  brand: string;
  name: string;
  year: string;
  concentration: string;
  family: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  performance: {
    longevity: number; // 1-10
    sillage: number;   // 1-10
    projection: number; // 1-10
  };
  bestUsed: {
    seasons: string[];
    timeOfDay: string;
    occasion: string;
  };
}

export interface ComparisonResult {
  perfume1: PerfumeInfo;
  perfume2: PerfumeInfo;
  differenceSummary: string;
  recommendation: string;
  similarityPercentage: number;
  similarityReason: string;
  expertOpinions: {
    perfumer: string;
    quote: string;
  }[];
  alternativeRecommendations: {
    name: string;
    reason: string;
  }[];
}
