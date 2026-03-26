export interface Challenge {
  id: string;
  title: string;
  description: string;
  content: string;
  examples: ChallengeExample[];
}

export interface ChallengeExample {
  id: string;
  xValue: number;
  yValue: number;
  expectedValue: number;
}
