import * as THREE from 'three';

/**
 * Creates a 3D Cube mesh
 * @param {number} size - Size of the cube (default: 1)
 * @param {number} color - Hex color code (default: 0x6366F1)
 * @returns {THREE.Mesh} Cube mesh
 */
export function createCube(size = 1, color = 0x6366F1) {
  const geometry = new THREE.BoxGeometry(size, size, size);
  const material = new THREE.MeshPhongMaterial({
    color: color,
    shininess: 100,
  });
  const cube = new THREE.Mesh(geometry, material);
  return cube;
}

/**
 * Creates a 3D Rectangle (Box) mesh
 * @param {number} width - Width of the rectangle
 * @param {number} height - Height of the rectangle
 * @param {number} depth - Depth of the rectangle
 * @param {number} color - Hex color code (default: 0x6366F1)
 * @param {number} shininess - Material shininess (default: 100)
 * @param {number} roughness - Material roughness (default: 0.3)
 * @returns {THREE.Mesh} Rectangle mesh
 */
export function createRectangle(width = 1, height = 1, depth = 1, color = 0x6366F1, shininess = 100, roughness = 0.3) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshPhongMaterial({
    color: color,
    shininess: shininess,
    specular: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x000000),
  });
  const rectangle = new THREE.Mesh(geometry, material);
  return rectangle;
}

/**
 * Creates a 3D Cylinder mesh
 * @param {number} radiusTop - Top radius
 * @param {number} radiusBottom - Bottom radius
 * @param {number} height - Height of the cylinder
 * @param {number} segments - Number of segments (default: 32)
 * @param {number} color - Hex color code (default: 0x6366F1)
 * @param {number} shininess - Material shininess (default: 100)
 * @param {number} roughness - Material roughness (default: 0.3)
 * @returns {THREE.Mesh} Cylinder mesh
 */
export function createCylinder(radiusTop = 0.5, radiusBottom = 0.5, height = 1, segments = 32, color = 0x6366F1, shininess = 100, roughness = 0.3) {
  const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
  const material = new THREE.MeshPhongMaterial({
    color: color,
    shininess: shininess,
    specular: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x000000),
  });
  const cylinder = new THREE.Mesh(geometry, material);
  return cylinder;
}

/**
 * Rotates a mesh 360 degrees continuously
 * @param {THREE.Mesh} mesh - The mesh to rotate
 * @param {number} speedX - Rotation speed on X axis (default: 0.005)
 * @param {number} speedY - Rotation speed on Y axis (default: 0.01)
 * @param {number} speedZ - Rotation speed on Z axis (default: 0)
 */
export function rotate360(mesh, speedX = 0.005, speedY = 0.01, speedZ = 0) {
  if (mesh) {
    mesh.rotation.x += speedX;
    mesh.rotation.y += speedY;
    mesh.rotation.z += speedZ;
  }
}

/**
 * Creates a scene with lighting setup
 * @returns {Object} Object containing scene, camera, and lights
 */
export function createSceneWithLighting(width, height) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
  
  // Add ambient light
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  // Add directional light
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);
  
  return { scene, camera };
}
