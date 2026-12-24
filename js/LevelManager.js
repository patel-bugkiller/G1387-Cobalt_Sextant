class LevelManager {
  static getLevelConfig(levelNumber) {
    if (levelNumber === 1) {
      return {
        number: 1,
        name: 'THE FIRST BEARING',
        subtitle: 'Deep-Crust Cavern // Sector 01',
        description:
          'Align Mirror A and Mirror B to guide the navigation beam into the dual-chute splitter while avoiding moving shoals.',
        objectives: [
          'Rotate Mirror A (45°) and Mirror B (45°) to establish the navigation beam.',
          'Time your alignment around moving shoal formations.',
          'Balance supply throughput across Chute A and Chute B (Target: 70 each).'
        ],
        timeLimit: 0, // No time pressure
        emitter: { x: 130, y: 240, angleDeg: 0 },
        mirrors: [
          { id: 'A', label: 'A', x: 430, y: 240, initialAngle: 22, targetAngle: 45, tolerance: 6 },
          { id: 'B', label: 'B', x: 430, y: 500, initialAngle: 68, targetAngle: 45, tolerance: 6 }
        ],
        target: { x: 1080, y: 500, radius: 42 },
        shoals: [
          { x: 430, y: 370, vx: 1, vy: 0, range: 95, speed: 1.1, radius: 28, pattern: 'oscillate', phase: 0 },
          { x: 760, y: 500, vx: 0, vy: 1, range: 90, speed: 1.25, radius: 30, pattern: 'oscillate', phase: 1.5 }
        ],
        chuteTarget: 70,
        chuteCapacity: 110,
        tremor: { enabled: false }
      };
    }

    return {
      number: 2,
      name: 'THE MAGNETIC DIVIDE',
      subtitle: 'Deep-Crust Cavern // Sector 02',
      description:
        'High-pressure finale. Compensate for magnetic ore tremors, navigate faster shoal patterns, and balance both chutes before time expires.',
      objectives: [
        'Align Mirror A and Mirror B under tighter angular tolerances.',
        'Counteract magnetic ore tremors that cause angular drift.',
        'Deliver 85 units to both Chute A and Chute B before the 150s timer expires.'
      ],
      timeLimit: 150,
      emitter: { x: 120, y: 210, angleDeg: 0 },
      mirrors: [
        { id: 'A', label: 'A', x: 450, y: 210, initialAngle: 20, targetAngle: 45, tolerance: 6 },
        { id: 'B', label: 'B', x: 450, y: 510, initialAngle: 75, targetAngle: 45, tolerance: 6 }
      ],
      target: { x: 1090, y: 510, radius: 42 },
      shoals: [
        { x: 450, y: 360, vx: 1, vy: 0, range: 105, speed: 1.2, radius: 24, pattern: 'oscillate', phase: 0 },
        { x: 700, y: 510, vx: 0, vy: 1, range: 100, speed: 1.3, radius: 25, pattern: 'oscillate', phase: 1.1 },
        { x: 890, y: 510, vx: 0, vy: 0, range: 85, speed: 1.05, radius: 22, pattern: 'orbit', phase: 2.2 }
      ],
      chuteTarget: 85,
      chuteCapacity: 130,
      tremor: { enabled: true, interval: 13, warningDuration: 3.0, activeDuration: 2.4, strength: 7 }
    };
  }
}
