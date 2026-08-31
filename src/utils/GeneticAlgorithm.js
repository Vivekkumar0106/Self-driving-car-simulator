// Genetic algorithm for training
export class GeneticAlgorithm {
  constructor(populationSize = 20) {
    this.populationSize = populationSize;
    this.generation = 0;
    this.bestFitness = 0;
  }

  selectBest(population, count) {
    return population
      .sort((a, b) => b.fitness - a.fitness)
      .slice(0, count);
  }

  createNewGeneration(population, createIndividual) {
    const best = this.selectBest(population, Math.ceil(this.populationSize * 0.2));
    const newPopulation = [...best];

    while (newPopulation.length < this.populationSize) {
      const parent = best[Math.floor(Math.random() * best.length)];
      const child = createIndividual();
      child.brain = parent.brain.copy();
      child.brain.mutate(0.1);
      newPopulation.push(child);
    }

    this.generation++;
    this.bestFitness = best[0].fitness;

    return newPopulation;
  }
}

// Genetic algorithm with elitism
export function evolvePopulation(population, createIndividual, config = {}) {
  const {
    eliteSize = Math.ceil(population.length * 0.2),
    mutationRate = 0.1,
  } = config;

  // Sort by fitness
  const sorted = population.sort((a, b) => b.fitness - a.fitness);
  const elite = sorted.slice(0, eliteSize);

  // Create new population
  const newPopulation = [...elite];

  while (newPopulation.length < population.length) {
    const parent = elite[Math.floor(Math.random() * elite.length)];
    const child = createIndividual();
    child.brain = parent.brain.copy();
    child.brain.mutate(mutationRate);
    newPopulation.push(child);
  }

  return newPopulation;
}
