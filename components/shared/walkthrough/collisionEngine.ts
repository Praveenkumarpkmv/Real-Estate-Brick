/**
 * 3D Architectural Walkthrough Collision & Navigation Engine
 * Prevents camera from passing through solid walls, glass doors, and furniture bounding boxes.
 * Supports doorways, staircases, and room boundary constraints.
 */

export interface BoundingBox3D {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
  isObstacle?: boolean;
}

export interface Doorway3D {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
}

// Bounding boxes for Ground Floor (Y in range 0 - 3.2m)
export const GROUND_OBSTACLES: BoundingBox3D[] = [
  // Outer perimeter boundary limits
  { id: "wall-north", minX: -8.5, maxX: 8.5, minZ: -7.5, maxZ: -7.0, minY: 0, maxY: 3.5, isObstacle: true },
  { id: "wall-south-left", minX: -8.5, maxX: -1.2, minZ: 7.0, maxZ: 7.5, minY: 0, maxY: 3.5, isObstacle: true },
  { id: "wall-south-right", minX: 1.2, maxX: 8.5, minZ: 7.0, maxZ: 7.5, minY: 0, maxY: 3.5, isObstacle: true },
  { id: "wall-west", minX: -8.5, maxX: -8.0, minZ: -7.5, maxZ: 7.5, minY: 0, maxY: 3.5, isObstacle: true },
  { id: "wall-east-boundary", minX: 10.5, maxX: 11.0, minZ: -7.5, maxZ: 7.5, minY: 0, maxY: 3.5, isObstacle: true },

  // Interior dividing walls
  // Foyer to Dining partition (leaving a 2.4m doorway from Z: 4.5 to 5.5)
  { id: "wall-foyer-dining-1", minX: -3.2, maxX: -2.8, minZ: 1.5, maxZ: 4.5, minY: 0, maxY: 3.2, isObstacle: true },
  { id: "wall-foyer-dining-2", minX: -3.2, maxX: -2.8, minZ: 5.5, maxZ: 7.5, minY: 0, maxY: 3.2, isObstacle: true },

  // Kitchen dividing wall with double opening
  { id: "wall-kitchen-back", minX: -8.0, maxX: -3.0, minZ: -3.5, maxZ: -3.0, minY: 0, maxY: 3.2, isObstacle: true },

  // Kitchen Island furniture obstacle
  { id: "furn-kitchen-island", minX: -5.8, maxX: -3.8, minZ: -1.2, maxZ: 1.2, minY: 0, maxY: 1.1, isObstacle: true },

  // Living Room Main Sofa Sectional
  { id: "furn-living-sofa", minX: -1.8, maxX: 1.8, minZ: 3.0, maxZ: 4.2, minY: 0, maxY: 1.0, isObstacle: true },
  { id: "furn-coffee-table", minX: -0.9, maxX: 0.9, minZ: 1.5, maxZ: 2.5, minY: 0, maxY: 0.6, isObstacle: true },
  { id: "furn-tv-credenza", minX: -1.8, maxX: 1.8, minZ: -0.6, maxZ: -0.1, minY: 0, maxY: 0.8, isObstacle: true },

  // Swimming pool basin obstacle (water basin)
  { id: "pool-water-basin", minX: 3.2, maxX: 9.8, minZ: -4.5, maxZ: 1.5, minY: -1.5, maxY: 0.1, isObstacle: true },
];

// Bounding boxes for First Floor (Y in range 3.2 - 6.4m)
export const FIRST_FLOOR_OBSTACLES: BoundingBox3D[] = [
  // Outer perimeter limits
  { id: "f1-wall-north", minX: -8.5, maxX: 8.5, minZ: -7.5, maxZ: -7.0, minY: 3.2, maxY: 6.5, isObstacle: true },
  { id: "f1-wall-south", minX: -8.5, maxX: 8.5, minZ: 5.0, maxZ: 5.5, minY: 3.2, maxY: 6.5, isObstacle: true },
  { id: "f1-wall-west", minX: -8.5, maxX: -8.0, minZ: -7.5, maxZ: 5.5, minY: 3.2, maxY: 6.5, isObstacle: true },
  { id: "f1-wall-east", minX: 8.0, maxX: 8.5, minZ: -7.5, maxZ: 5.5, minY: 3.2, maxY: 6.5, isObstacle: true },

  // Partition between Master Suite and Guest Bedroom (doorway between Z: -1.0 to 0.5)
  { id: "f1-wall-divider-1", minX: -2.2, maxX: -1.8, minZ: -7.0, maxZ: -1.0, minY: 3.2, maxY: 6.5, isObstacle: true },
  { id: "f1-wall-divider-2", minX: -2.2, maxX: -1.8, minZ: 0.5, maxZ: 5.0, minY: 3.2, maxY: 6.5, isObstacle: true },

  // Partition to Ensuite Spa Bath (doorway at Z: 1.0)
  { id: "f1-wall-bath-1", minX: 2.8, maxX: 3.2, minZ: -4.0, maxZ: 0.0, minY: 3.2, maxY: 6.5, isObstacle: true },
  { id: "f1-wall-bath-2", minX: 2.8, maxX: 3.2, minZ: 2.0, maxZ: 4.8, minY: 3.2, maxY: 6.5, isObstacle: true },

  // Master Bed Obstacle
  { id: "furn-master-bed", minX: -1.2, maxX: 1.2, minZ: -5.5, maxZ: -3.0, minY: 3.2, maxY: 4.2, isObstacle: true },

  // Guest Bed Obstacle
  { id: "furn-guest-bed", minX: -6.8, maxX: -4.2, minZ: -1.0, maxZ: 1.5, minY: 3.2, maxY: 4.2, isObstacle: true },
];

// Rooftop Terrace Obstacles (Y in range 6.4 - 9.0m)
export const ROOFTOP_OBSTACLES: BoundingBox3D[] = [
  // Parapet safety glass wall boundaries
  { id: "rf-parapet-north", minX: -7.0, maxX: 7.0, minZ: -6.5, maxZ: -6.0, minY: 6.4, maxY: 7.8, isObstacle: true },
  { id: "rf-parapet-south", minX: -7.0, maxX: 7.0, minZ: 4.0, maxZ: 4.5, minY: 6.4, maxY: 7.8, isObstacle: true },
  { id: "rf-parapet-west", minX: -7.0, maxX: -6.5, minZ: -6.5, maxZ: 4.5, minY: 6.4, maxY: 7.8, isObstacle: true },
  { id: "rf-parapet-east", minX: 6.5, maxX: 7.0, minZ: -6.5, maxZ: 4.5, minY: 6.4, maxY: 7.8, isObstacle: true },

  // Gazebo bar counter
  { id: "rf-bar-counter", minX: 2.0, maxX: 4.5, minZ: -2.0, maxZ: -1.0, minY: 6.4, maxY: 7.5, isObstacle: true },
];

/**
 * Checks if a proposed [x, y, z] camera or player position with radius intersects any obstacle.
 */
export function testPositionCollision(
  x: number,
  y: number,
  z: number,
  radius: number = 0.45
): boolean {
  let obstacles: BoundingBox3D[] = [];

  if (y < 3.0) {
    obstacles = GROUND_OBSTACLES;
  } else if (y < 6.2) {
    obstacles = FIRST_FLOOR_OBSTACLES;
  } else {
    obstacles = ROOFTOP_OBSTACLES;
  }

  for (const box of obstacles) {
    const minX = box.minX - radius;
    const maxX = box.maxX + radius;
    const minZ = box.minZ - radius;
    const maxZ = box.maxZ + radius;
    const minY = (box.minY ?? 0) - 0.2;
    const maxY = (box.maxY ?? 10) + 0.2;

    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ && y >= minY && y <= maxY) {
      return true; // Collision detected
    }
  }

  return false;
}

/**
 * Validates and slides position along unobstructed axes (AABB sliding response)
 */
export function resolveMovementWithCollision(
  currentPos: [number, number, number],
  displacement: [number, number, number],
  radius: number = 0.45
): [number, number, number] {
  const [curX, curY, curZ] = currentPos;
  const [dx, dy, dz] = displacement;

  const targetX = curX + dx;
  const targetY = curY + dy;
  const targetZ = curZ + dz;

  // Try moving both X and Z
  if (!testPositionCollision(targetX, targetY, targetZ, radius)) {
    return [targetX, targetY, targetZ];
  }

  // If blocked, try moving only along X axis
  if (!testPositionCollision(targetX, targetY, curZ, radius)) {
    return [targetX, targetY, curZ];
  }

  // If X is blocked, try moving only along Z axis
  if (!testPositionCollision(curX, targetY, targetZ, radius)) {
    return [curX, targetY, targetZ];
  }

  // Both axes blocked, stay at current position
  return [curX, targetY, curZ];
}
