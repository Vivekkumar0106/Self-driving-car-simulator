// Neural network for the car AI
export class NeuralNetwork {
  constructor(inputSize = 5, hiddenSize = 16, outputSize = 2) {
    this.inputSize = inputSize;
    this.hiddenSize = hiddenSize;
    this.outputSize = outputSize;

    // Weights between input and hidden layer
    this.weights1 = this.randomMatrix(inputSize, hiddenSize);
    this.bias1 = this.randomArray(hiddenSize);

    // Weights between hidden and output layer
    this.weights2 = this.randomMatrix(hiddenSize, outputSize);
    this.bias2 = this.randomArray(outputSize);
  }

  randomArray(size) {
    return Array(size)
      .fill(0)
      .map(() => Math.random() * 2 - 1);
  }

  randomMatrix(rows, cols) {
    return Array(rows)
      .fill(0)
      .map(() => this.randomArray(cols));
  }

  sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }

  tanh(x) {
    return Math.tanh(x);
  }

  relu(x) {
    return Math.max(0, x);
  }

  predict(inputs) {
    // Hidden layer
    let hidden = Array(this.hiddenSize).fill(0);
    for (let i = 0; i < this.inputSize; i++) {
      for (let j = 0; j < this.hiddenSize; j++) {
        hidden[j] += inputs[i] * this.weights1[i][j];
      }
    }
    for (let i = 0; i < this.hiddenSize; i++) {
      hidden[i] += this.bias1[i];
      hidden[i] = this.relu(hidden[i]);
    }

    // Output layer
    let output = Array(this.outputSize).fill(0);
    for (let i = 0; i < this.hiddenSize; i++) {
      for (let j = 0; j < this.outputSize; j++) {
        output[j] += hidden[i] * this.weights2[i][j];
      }
    }
    for (let i = 0; i < this.outputSize; i++) {
      output[i] += this.bias2[i];
      output[i] = this.tanh(output[i]);
    }

    return output;
  }

  mutate(rate = 0.1) {
    // Mutate weights1
    for (let i = 0; i < this.inputSize; i++) {
      for (let j = 0; j < this.hiddenSize; j++) {
        if (Math.random() < rate) {
          this.weights1[i][j] += (Math.random() - 0.5) * 0.5;
        }
      }
    }

    // Mutate bias1
    for (let i = 0; i < this.hiddenSize; i++) {
      if (Math.random() < rate) {
        this.bias1[i] += (Math.random() - 0.5) * 0.5;
      }
    }

    // Mutate weights2
    for (let i = 0; i < this.hiddenSize; i++) {
      for (let j = 0; j < this.outputSize; j++) {
        if (Math.random() < rate) {
          this.weights2[i][j] += (Math.random() - 0.5) * 0.5;
        }
      }
    }

    // Mutate bias2
    for (let i = 0; i < this.outputSize; i++) {
      if (Math.random() < rate) {
        this.bias2[i] += (Math.random() - 0.5) * 0.5;
      }
    }
  }

  copy() {
    const copy = new NeuralNetwork(this.inputSize, this.hiddenSize, this.outputSize);
    copy.weights1 = JSON.parse(JSON.stringify(this.weights1));
    copy.bias1 = [...this.bias1];
    copy.weights2 = JSON.parse(JSON.stringify(this.weights2));
    copy.bias2 = [...this.bias2];
    return copy;
  }
}
