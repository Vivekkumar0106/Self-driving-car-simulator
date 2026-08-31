# Self-Driving Car Simulation

A neural network-based self-driving car simulation built with React and Vite. Features AI cars that learn to navigate obstacles using genetic algorithms and neural networks.

## Features

### 🚗 Simulation Modes
- **Manual Simulation**: Watch pre-trained AI cars navigate the track
- **Training Mode**: Watch the AI evolve and improve over multiple generations

### 🧠 AI & Learning
- **Neural Networks**: 5-input (sensors), 2-output (acceleration, steering) neural networks control each car
- **Genetic Algorithm**: Population-based learning with mutation and selection
- **Sensor System**: 5 raycasting sensors detect obstacles and road boundaries

### 📊 Real-time Statistics
- Generation counter
- Best fitness tracking
- Live car counts (alive/dead)
- Average fitness metrics
- Simulation mode indicator

### 🎮 Controls
- Start/Stop simulation
- Training mode with evolving AI
- Real-time metrics dashboard

## How It Works

### Car Physics
- Position-based movement
- Speed control with acceleration
- Steering angle rotation
- 5 sensor rays for environmental awareness

### Neural Network
- Input: 5 normalized sensor readings (0-1)
- Hidden Layer: 16 neurons with ReLU activation
- Output: 2 values (acceleration, steering) with tanh activation

### Genetic Algorithm
- Population: 20 cars per generation
- Selection: Top 20% survive to next generation
- Mutation: Random weight modifications (10% rate)
- Elite Preservation: Best cars carry forward unchanged

### Training Process
1. Initialize population with random neural networks
2. Run simulation for fixed time (500 frames)
3. Measure fitness based on distance traveled
4. Select best performers
5. Create new generation with mutations
6. Repeat until convergence

## Obstacles & Environment
- Multiple static obstacles on track
- Road boundaries with collision detection
- Track length: 500 pixels
- Track width: 800 pixels

## Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Technologies Used
- **React**: UI framework and state management
- **Vite**: Build tool and dev server
- **Canvas API**: Real-time rendering
- **Neural Networks**: Custom implementation
- **Genetic Algorithms**: Evolutionary learning

## Project Structure
```
src/
├── components/
│   ├── Simulation.jsx      # Main simulation component
│   └── Simulation.css      # Styling
├── utils/
│   ├── Car.js             # Car physics and sensor logic
│   ├── NeuralNetwork.js   # Neural network implementation
│   └── GeneticAlgorithm.js # Evolution logic
├── App.jsx                # Main app component
├── main.jsx               # React entry point
└── index.css              # Global styles
```

## Algorithm Details

### Sensor Input Processing
Each car has 5 sensors at different angles:
- Front (0°)
- Front-Left (-30°)
- Front-Right (+30°)
- Left (-90°)
- Right (+90°)

Sensors output normalized distance (0-1) where 1 = far, 0 = collision.

### Network Architecture
```
5 Inputs → 16 Hidden (ReLU) → 2 Outputs (tanh)
- Output 1: Acceleration (-0.5 to +0.5)
- Output 2: Steering (-0.5 to +0.5)
```

### Fitness Function
```javascript
fitness = distance_traveled * 0.1 + bonus_for_avoiding_obstacles
```

## Performance Metrics
- Renders at 60 FPS
- Smooth real-time learning visualization
- Genetic algorithm converges typically in 50-100 generations

## Future Enhancements
- [ ] Multi-lane racing
- [ ] More complex obstacles
- [ ] Cone and waypoint-based reward system
- [ ] Network visualization
- [ ] Save/load trained models
- [ ] 3D visualization with Three.js
- [ ] Reinforcement learning alternatives (Q-learning, DQN)

## License
MIT

## Author
AI Bharat Project
