import * as THREE from 'three';

/**
 * Creates a decoration mesh based on type
 * @param {string} type - Type of decoration (15 types available)
 * @param {number} scale - Scale factor (default: 0.1)
 * @returns {THREE.Mesh} Decoration mesh
 */
export function createDecoration(type, scale = 0.1) {
  let geometry;
  let material;
  let color;

  switch (type) {
    case 'cherry':
      geometry = new THREE.SphereGeometry(scale * 0.3, 16, 16);
      color = 0xFF0000; // Red
      break;
    case 'strawberry':
      geometry = new THREE.ConeGeometry(scale * 0.4, scale * 0.6, 8);
      color = 0xFF6B9D; // Pink
      break;
    case 'chocolate':
      geometry = new THREE.BoxGeometry(scale * 0.3, scale * 0.3, scale * 0.1);
      color = 0x8B4513; // Brown
      break;
    case 'star':
      // Create a simple star shape using a box rotated
      geometry = new THREE.BoxGeometry(scale * 0.4, scale * 0.4, scale * 0.1);
      color = 0xFFD700; // Gold
      break;
    case 'candle':
      geometry = new THREE.CylinderGeometry(scale * 0.1, scale * 0.1, scale * 0.8, 8);
      color = 0xFFFFFF; // White
      break;
    case 'sprinkle':
      geometry = new THREE.CylinderGeometry(scale * 0.05, scale * 0.05, scale * 0.3, 8);
      color = 0xFF69B4; // Hot pink
      break;
    case 'flower':
      // Flower shape - use octahedron for petal-like appearance
      geometry = new THREE.OctahedronGeometry(scale * 0.3, 0);
      color = 0xFFB6C1; // Light pink
      break;
    case 'heart':
      // Heart shape - use torus for heart-like appearance
      geometry = new THREE.TorusGeometry(scale * 0.2, scale * 0.1, 8, 16);
      color = 0xFF1493; // Deep pink
      break;
    case 'balloon':
      // Balloon shape - elongated sphere
      geometry = new THREE.SphereGeometry(scale * 0.25, 16, 16);
      color = 0xFF6347; // Tomato red
      break;
    case 'confetti':
      // Confetti - small flat square
      geometry = new THREE.BoxGeometry(scale * 0.15, scale * 0.15, scale * 0.05);
      color = 0xFFD700; // Gold
      break;
    case 'number':
      // Number - rectangular block
      geometry = new THREE.BoxGeometry(scale * 0.25, scale * 0.35, scale * 0.1);
      color = 0xFFFFFF; // White
      break;
    case 'bow':
      // Bow - two overlapping boxes
      geometry = new THREE.BoxGeometry(scale * 0.3, scale * 0.2, scale * 0.1);
      color = 0xFF69B4; // Hot pink
      break;
    case 'candy':
      // Candy - rounded box
      geometry = new THREE.BoxGeometry(scale * 0.25, scale * 0.25, scale * 0.15);
      color = 0xFF1493; // Deep pink
      break;
    case 'cookie':
      // Cookie - flat cylinder
      geometry = new THREE.CylinderGeometry(scale * 0.3, scale * 0.3, scale * 0.1, 16);
      color = 0xD2691E; // Chocolate
      break;
    case 'berry':
      // Berry - small sphere
      geometry = new THREE.SphereGeometry(scale * 0.2, 16, 16);
      color = 0x4B0082; // Indigo
      break;
    default:
      geometry = new THREE.SphereGeometry(scale * 0.2, 16, 16);
      color = 0xFFFFFF;
  }

  material = new THREE.MeshPhongMaterial({
    color: color,
    shininess: 50,
  });

  const decoration = new THREE.Mesh(geometry, material);
  
  // Special rotations for certain decorations
  if (type === 'heart') {
    decoration.rotation.x = Math.PI / 2;
  }
  if (type === 'balloon') {
    decoration.scale.set(1, 1.3, 1); // Make it more balloon-like
  }
  
  return decoration;
}

/**
 * Creates a 3D text mesh (simplified - using geometry for now)
 * @param {string} text - Text content
 * @param {number} color - Hex color code
 * @param {number} size - Text size (default: 0.2)
 * @returns {THREE.Mesh} Text mesh placeholder
 */
export function createTextMesh(text, color = 0xFFFFFF, size = 0.2) {
  // Create a plane that represents text
  // Width based on text length, height based on size
  const textLength = text.length;
  const width = size * textLength * 0.4; // Wider for better visibility
  const height = size * 0.8;
  
  const geometry = new THREE.PlaneGeometry(width, height);
  const material = new THREE.MeshPhongMaterial({
    color: color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.95,
    emissive: new THREE.Color(color).multiplyScalar(0.3), // Add some glow
  });
  
  const textMesh = new THREE.Mesh(geometry, material);
  
  // Add a border/outline effect by creating a slightly larger plane behind
  const outlineGeometry = new THREE.PlaneGeometry(width * 1.1, height * 1.1);
  const outlineMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000, // Black outline
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.5,
  });
  const outline = new THREE.Mesh(outlineGeometry, outlineMaterial);
  outline.position.z = -0.01; // Slightly behind the text
  textMesh.add(outline);
  
  return textMesh;
}
