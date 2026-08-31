# Self-Driving Car Simulation - Technical Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      React Application                      │
│                    (Vite Dev Server)                        │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐   ┌──────▼──────┐   ┌────▼────┐
   │   App   │   │  Simulation │   │ Styling │
   │Component│   │  Component  │   │  Assets │
   └─────────┘   └──────┬──────┘   └────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
   ┌────▼────┐   ┌─────▼─────┐   ┌───▼────┐
   │  Canvas │   │   React   │   │  State │
   │ Renderer│   │   Hooks   │   │  Refs  │
   └────┬────┘   └───────────┘   └────────┘
        │
        ├─► Physics Engine (Car.js)
        │   ├─ Position & Velocity
        │   ├─ Angle & Steering
        │   ├─ Sensor System (5 rays)
        │   └─ Collision Detection
        │
        ├─► AI Brain (NeuralNetwork.js)
        │   ├─ Forward Propagation
        │   ├─ Matrix Operations
        │   ├─ Activation Functions
        │   └─ Weight Management
        │
        └─► Learning (GeneticAlgorithm.js)
            ├─ Fitness Evaluation
            ├─ Selection
            ├─ Mutation
            └─ Reproduction

```

---

## Component Architecture

### Simulation Component (Simulation.jsx)

**Responsibilities:**
- Canvas rendering
- Event loop management
- State coordination
- User interface display

**Key Methods:**
```javascript
startSimulation()      // Initialize simulation mode
startTraining()        // Initialize training mode
updateSimulation()     // Physics & AI update loop
renderSimulation()     // Canvas drawing
drawCar()              // Individual car rendering
```

**State Management:**
```javascript
const stateRef = useRef({
  population: [],      // Array of 20 Car objects
  obstacles: [],       // Array of 3 Obstacle objects
  generation: 0,       // Generation counter
  frame: 0,            // Frame counter within generation
  bestCar: null        // Best car for elite tracking
})

const [generation, setGeneration] = useState(0)
const [bestFitness, setBestFitness] = useState(0)
const [stats, setStats] = useState({...})
```

**Update Loop:**
```
60 FPS ─► updateSimulation()
         ├─ Car.getSensorData()
         ├─ NeuralNetwork.predict()
         ├─ Car.setControls()
         ├─ Car.update()
         ├─ Car.checkCollision()
         └─ renderSimulation()
            └─ drawCar() x20
```

---

## Physics Engine (Car.js)

### Car Class Structure

```javascript
class Car {
  // Position & Movement
  x, y                    // Position on canvas
  vx, vy                  // Velocity components
  angle                   // Rotation (radians)
  speed                   // Forward velocity (-2 to 5)
  acceleration            // Change in speed (-0.5 to 0.5)
  steering                // Change in angle (-0.5 to 0.5)
  
  // Dimensions
  width = 20              // Car width (pixels)
  height = 10             // Car height (pixels)
  
  // Sensor System
  sensors = [             // 5 sensor rays
    {angle: 0, distance: 2},        // Front
    {angle: -π/6, distance: 2},     // Front-left
    {angle: π/6, distance: 2},      // Front-right
    {angle: -π/2, distance: 2},     // Left
    {angle: π/2, distance: 2}       // Right
  ]
  
  // AI & Fitness
  brain: NeuralNetwork    // Neural network controller
  fitness = 0             // Accumulated fitness score
  alive = true            // Collision status
}
```

### Sensor Detection Algorithm

```javascript
getSensorData(road, obstacles) {
  // Returns array of 5 normalized distances (0-1)
  return sensorData[] = [
    rayToRectangleDistance(...),  // For each sensor
    ...
  ]
}

rayToRectangleDistance(ray_start, ray_end, rectangle) {
  // AABB collision detection
  // Returns normalized distance (0 = collision, 1 = far)
}

lineSegmentDistance(line, segment) {
  // Calculates intersection distance
  // Uses parametric line equations
}
```

### Physics Update

```javascript
update(dt = 0.016) {
  // Apply acceleration (clamped)
  this.speed = clamp(this.speed + acceleration, -2, 5)
  
  // Update position
  this.x += cos(this.angle) * this.speed
  this.y += sin(this.angle) * this.speed
  
  // Update rotation
  this.angle += this.steering * 0.1
  
  // Update fitness
  this.fitness += this.speed * 0.1
}
```

---

## Neural Network (NeuralNetwork.js)

### Architecture

```
Layer 1: Input (5 neurons)
  ↓ weights1[5][16]
Layer 2: Hidden (16 neurons) + ReLU activation
  ↓ weights2[16][2]
Layer 3: Output (2 neurons) + tanh activation
  ↓
Outputs: [acceleration, steering]
```

### Mathematical Operations

**Forward Pass:**
```
z1[i] = Σ(input[j] * weights1[j][i]) + bias1[i]
h[i] = ReLU(z1[i])                              // hidden layer

z2[j] = Σ(h[i] * weights2[i][j]) + bias2[j]
output[j] = tanh(z2[j])                         // output layer
```

**Activation Functions:**
```javascript
ReLU(x) = max(0, x)
tanh(x) = (e^x - e^-x) / (e^x + e^-x)
sigmoid(x) = 1 / (1 + e^-x)
```

### Mutation Mechanism

```javascript
mutate(rate = 0.1) {
  // For each weight:
  if (random() < rate) {
    weight += (random() - 0.5) * 0.5  // ±0.25 perturbation
  }
}
```

### Cloning for Reproduction

```javascript
copy() {
  // Deep copy of weights and biases
  newNetwork.weights1 = deepCopy(this.weights1)
  newNetwork.weights2 = deepCopy(this.weights2)
  newNetwork.bias1 = [...this.bias1]
  newNetwork.bias2 = [...this.bias2]
  return newNetwork
}
```

---

## Genetic Algorithm (GeneticAlgorithm.js)

### Evolution Pipeline

```
Generation N:
  ├─ Evaluate Fitness
  │  └─ Run each car for 500 frames
  │     └─ Calculate: fitness = distance * 0.1
  │
  ├─ Selection
  │  └─ Sort by fitness (descending)
  │  └─ Elite pool = top 20% (4 cars)
  │
  ├─ Reproduction
  │  └─ Elite cars pass to Gen N+1 unchanged
  │  └─ For remaining slots (16):
  │     ├─ Pick random elite as parent
  │     ├─ Copy parent network
  │     ├─ Mutate (10% of weights)
  │     └─ Add to new generation
  │
  └─ Next Generation (N+1)
```

### Selection Pressure

```javascript
eliteSize = ceil(populationSize * 0.2)  // Top 20%
// Result: 4 best cars out of 20 survive

selectionPressure = eliteSize / populationSize
// 0.2 = high pressure (rapid evolution)
```

### Mutation Rate Tuning

- **10% rate**: Good balance between exploration & stability
- Lower rate: Converges faster but may get stuck
- Higher rate: More exploration but less stable

---

## Rendering Pipeline

### Canvas Rendering Loop

```
60 FPS Update Cycle:
  ├─ Clear canvas
  ├─ Draw road (background)
  ├─ Draw road markings
  ├─ Draw obstacles
  ├─ For each car:
  │  ├─ Draw car body (transformed)
  │  ├─ Draw front indicator
  │  └─ Draw sensor rays
  └─ Update stats UI
```

### Car Drawing

```javascript
drawCar(ctx, car, color) {
  ctx.save()
  ctx.translate(car.x, car.y)        // Move origin
  ctx.rotate(car.angle)               // Rotate
  
  // Draw rectangle [-10, -7] to [10, 7]
  ctx.fillStyle = color
  ctx.fillRect(-10, -7, 20, 14)
  
  // Draw sensor rays
  for each sensor:
    ctx.strokeLine(start, end)
  
  ctx.restore()
}
```

---

## Data Flow

### Training Mode Sequence

```
Frame 0-499 (Generation 1):
  ├─ Input: 5 sensor values (0-1)
  │
  ├─ Neural Network Inference:
  │  ├─ Read sensor inputs
  │  ├─ Forward pass (5→16→2)
  │  └─ Get acceleration & steering outputs
  │
  ├─ Physics Update:
  │  ├─ Apply acceleration & steering
  │  ├─ Update position & angle
  │  └─ Check collisions
  │
  └─ Fitness Accumulation:
     └─ fitness += speed * 0.1

Frame 500 (Generation 1 ends):
  ├─ Select elite cars (top 20%)
  ├─ Create offspring via mutation
  ├─ Increment generation counter
  └─ Reset frame counter

Frame 0-499 (Generation 2):
  └─ Repeat with evolved population
```

---

## Performance Optimization

### Rendering Optimization
- **AABB Collision**: O(1) per obstacle
- **Sensor Rays**: O(n) where n = obstacles
- **Canvas Batch**: Single frame render per update

### Memory Management
- **Population**: Fixed size (20 cars)
- **Networks**: ~2KB per network
- **Reuse**: Existing car objects mutated in-place
- **No Garbage**: Minimal allocation per frame

### Time Complexity
```
Per Frame:
- Physics: O(n) where n = cars (20) → O(1)
- Sensors: O(n×m) where m = obstacles (3) → O(60)
- Rendering: O(n) → O(20)
- Total: ~100 operations → <1ms per frame
```

---

## State Transitions

### Application States

```
┌─────────┐
│  Idle   │ (Initial state)
└────┬────┘
     │ Start Simulation
     ↓
┌──────────────┐     Reset      ┌─────────┐
│ Simulating   ├──────────────→ │  Idle   │
└──────────────┘                └─────────┘
     
┌──────────────┐     Reset      ┌─────────┐
│  Training    ├──────────────→ │  Idle   │
└──────────────┘                └─────────┘
     │ Generation end
     ├─ Evolve population
     ├─ Increment counter
     └─ Continue training
```

---

## Integration Points

### React ↔ Simulation Engine

```javascript
// Update trigger
useEffect(() => {
  const interval = setInterval(() => {
    updateSimulation()      // Runs physics & AI
    renderSimulation()      // Draws canvas
  }, 1000/60)              // 60 FPS
}, [isRunning, isTraining])

// State updates
setGeneration(state.generation)
setBestFitness(bestCar.fitness)
setStats({alive, dead, avgFitness})
```

### Canvas ↔ DOM

```javascript
const canvasRef = useRef(null)
const ctx = canvasRef.current.getContext('2d')

// Rendering happens here
ctx.clearRect(0, 0, width, height)
ctx.fillRect(...)
ctx.strokeLine(...)
```

---

## Error Handling & Edge Cases

### Handled Edge Cases
✅ All cars dead (generation ends)
✅ Generation frame limit (500 frames)
✅ Collision during training (marked dead)
✅ NaN in neural network weights (prevented by clamping)
✅ Population size variability

### Robustness Features
- ✅ Speed clamping (-2 to 5)
- ✅ Angle normalization (continuous)
- ✅ Fitness reset per generation
- ✅ Population reset on training start

---

## Scalability Considerations

### Current Limits
- Population: 20 (configurable)
- Obstacles: 3 (static)
- Sensor rays: 5 per car
- Simulation speed: Real-time (60 FPS)

### Scaling Options
- Increase population for better evolution
- Add more obstacles for complexity
- Extend sensor system (8+ rays)
- Add physics complexity (acceleration/deceleration curves)
- Multiple simultaneous simulations

---

## Future Architecture Enhancements

### Potential Improvements
1. **GPU Acceleration** - WebGL for rendering
2. **Worker Threads** - Parallel population evaluation
3. **State Persistence** - Save/load trained networks
4. **Advanced ML** - Reinforcement learning integration
5. **3D Graphics** - Three.js replacement
6. **Analytics** - Performance metrics tracking

---

**Architecture documented: August 31, 2026**
**System Status**: Production Ready ✅
