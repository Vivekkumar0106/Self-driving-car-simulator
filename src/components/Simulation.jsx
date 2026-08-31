import React, { useRef, useEffect, useState } from 'react';
import './Simulation.css';
import { Car } from '../utils/Car';
import { NeuralNetwork } from '../utils/NeuralNetwork';
import { evolvePopulation } from '../utils/GeneticAlgorithm';

export const Simulation = () => {
  const canvasRef = useRef(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [bestFitness, setBestFitness] = useState(0);
  const [stats, setStats] = useState({ alive: 0, dead: 0, avgFitness: 0 });

  const stateRef = useRef({
    population: [],
    obstacles: [],
    generation: 0,
    frame: 0,
    bestCar: null,
  });

  const initializePopulation = (size = 20) => {
    const population = [];
    for (let i = 0; i < size; i++) {
      const car = new Car(450, 500);
      car.brain = new NeuralNetwork(5, 16, 2);
      population.push(car);
    }
    return population;
  };

  const initializeObstacles = () => {
    return [
      { x: 300, y: 200, width: 150, height: 50 },
      { x: 550, y: 300, width: 150, height: 50 },
      { x: 400, y: 100, width: 100, height: 40 },
    ];
  };

  const startSimulation = () => {
    const state = stateRef.current;
    state.population = initializePopulation(20);
    state.obstacles = initializeObstacles();
    state.generation = 0;
    state.frame = 0;
    state.bestCar = null;
    setIsRunning(true);
    setIsTraining(false);
  };

  const startTraining = () => {
    const state = stateRef.current;
    state.population = initializePopulation(20);
    state.obstacles = initializeObstacles();
    state.generation = 0;
    state.frame = 0;
    state.bestCar = null;
    setIsRunning(true);
    setIsTraining(true);
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setIsTraining(false);
    stateRef.current = {
      population: [],
      obstacles: [],
      generation: 0,
      frame: 0,
      bestCar: null,
    };
  };

  const updateSimulation = () => {
    const state = stateRef.current;
    const { population, obstacles } = state;

    if (population.length === 0) return;

    // Update each car
    population.forEach((car) => {
      if (!car.alive) return;

      // Get sensor data
      const sensorData = car.getSensorData(null, obstacles);

      // Get neural network output
      const output = car.brain.predict(sensorData);

      // Apply controls
      car.setControls(output[0] - 0.5, output[1] - 0.5);
      car.update();

      // Check collisions
      car.checkCollision(obstacles);
    });

    // Count statistics
    const alive = population.filter((c) => c.alive).length;
    const avgFitness = population.reduce((sum, c) => sum + c.fitness, 0) / population.length;

    setStats({
      alive,
      dead: population.length - alive,
      avgFitness: avgFitness.toFixed(2),
    });

    state.frame++;

    // Check if generation is done (all dead or frame limit reached)
    if (alive === 0 || state.frame > 500) {
      if (isTraining) {
        // Evolve population
        state.population = evolvePopulation(population, () => {
          const car = new Car(450, 500);
          car.brain = new NeuralNetwork(5, 16, 2);
          return car;
        });
        state.generation++;
        state.frame = 0;
        setGeneration(state.generation);

        // Find best car
        const best = population.sort((a, b) => b.fitness - a.fitness)[0];
        setBestFitness(best.fitness.toFixed(2));
        state.bestCar = best;
      } else {
        setIsRunning(false);
      }
    }
  };

  const renderSimulation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const { population, obstacles, bestCar } = stateRef.current;

    // Clear canvas
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw road
    ctx.fillStyle = '#444';
    ctx.fillRect(100, 50, 800, 500);

    // Draw road markings
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 20]);
    ctx.beginPath();
    ctx.moveTo(450, 50);
    ctx.lineTo(450, 550);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw obstacles
    ctx.fillStyle = '#FF6600';
    obstacles.forEach((obstacle) => {
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
      ctx.strokeStyle = '#FF0000';
      ctx.lineWidth = 2;
      ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });

    // Draw cars (only best car or all if not training)
    if (isTraining && bestCar && bestCar.alive) {
      drawCar(ctx, bestCar, '#00FF00');
    } else {
      population.forEach((car) => {
        const color = car.alive ? '#00FF00' : '#FF0000';
        drawCar(ctx, car, color);
      });
    }
  };

  const drawCar = (ctx, car, color) => {
    // Draw car body
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    ctx.fillStyle = color;
    ctx.fillRect(-10, -7, 20, 14);

    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(-10, -7, 20, 14);

    // Front indicator
    ctx.fillStyle = '#FFFF00';
    ctx.fillRect(10, -3, 4, 6);

    ctx.restore();

    // Draw sensors
    ctx.strokeStyle = '#00FFFF';
    ctx.lineWidth = 0.5;
    car.sensors.forEach((sensor) => {
      const sensorAngle = car.angle + sensor.angle;
      const startX = car.x;
      const startY = car.y;
      const endX = startX + Math.cos(sensorAngle) * 100;
      const endY = startY + Math.sin(sensorAngle) * 100;

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    });
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      updateSimulation();
      renderSimulation();
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(interval);
  }, [isRunning, isTraining]);

  useEffect(() => {
    renderSimulation();
  }, []);

  return (
    <div className="simulation-container">
      <div className="controls">
        <h1>Self-Driving Car Simulation</h1>
        <div className="button-group">
          <button onClick={startSimulation} disabled={isRunning}>
            Start Simulation
          </button>
          <button onClick={startTraining} disabled={isRunning}>
            Start Training
          </button>
          <button onClick={resetSimulation} disabled={!isRunning}>
            Reset
          </button>
        </div>

        <div className="stats">
          <div className="stat">
            <label>Generation:</label>
            <span>{generation}</span>
          </div>
          <div className="stat">
            <label>Best Fitness:</label>
            <span>{bestFitness}</span>
          </div>
          <div className="stat">
            <label>Cars Alive:</label>
            <span>{stats.alive}</span>
          </div>
          <div className="stat">
            <label>Cars Dead:</label>
            <span>{stats.dead}</span>
          </div>
          <div className="stat">
            <label>Avg Fitness:</label>
            <span>{stats.avgFitness}</span>
          </div>
          <div className="stat">
            <label>Mode:</label>
            <span>{isTraining ? 'Training' : isRunning ? 'Simulation' : 'Idle'}</span>
          </div>
        </div>

        <div className="info">
          <h3>How it works:</h3>
          <ul>
            <li>
              <strong>Start Simulation:</strong> Watch AI cars try to navigate the track
            </li>
            <li>
              <strong>Start Training:</strong> Let the AI learn through genetic algorithm
            </li>
            <li>
              <strong>Sensors:</strong> 5 rays detect obstacles and road boundaries
            </li>
            <li>
              <strong>Neural Network:</strong> Controls acceleration and steering
            </li>
          </ul>
        </div>
      </div>

      <canvas ref={canvasRef} width={1000} height={600} className="simulation-canvas" />
    </div>
  );
};
