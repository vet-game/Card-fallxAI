import type { Card } from '../data/cards';

export const randomPopulateHand = (options: Card[], probabilities: number[], handSize: number): Card[] => {
  const totalProbability = probabilities.reduce((sum, prob) => sum + prob, 0);
  const normalizedProbabilities = probabilities.map((prob) => prob / totalProbability);

  const hand = Array.from({ length: handSize }, () => {
    const randomValue = Math.random();
    let cumulativeProbability = 0;
    for (let i = 0; i < options.length; i++) {
      cumulativeProbability += normalizedProbabilities[i];
      if (randomValue < cumulativeProbability) {
        return options[i];
      }
    }
    return options[0];
  });

  return [...hand];
};

export const generateAttackOutcomes = (numTurns: number, missProbability: number): boolean[] => {
  if (!numTurns || !missProbability) {
    throw new Error('Total turn number or miss probability is not provided.');
  }
  const outcomes: boolean[] = [];
  for (let i = 0; i < numTurns; i++) {
    outcomes.push(Math.random() < missProbability);
  }
  return outcomes;
};

export const getClearEffectSchedule = (numTurns: number, turnInterval: number): boolean[] => {
  if (!numTurns || !turnInterval) {
    throw new Error('Total turn number or turn interval is not provided.');
  }
  return Array.from(
    { length: numTurns },
    (_, index) => (index + 1) % turnInterval === 0
  );
};
