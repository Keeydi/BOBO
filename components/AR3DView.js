import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, PanResponder } from 'react-native';
import { GLView } from 'expo-gl';
import * as THREE from 'three';
import { createRectangle, createCylinder, rotate360, createSceneWithLighting } from '../utils/shapes3D';
import { createDecoration, createTextMesh } from '../utils/decorations';
import { logger } from '../utils/logger';

const AR3DViewComponent = ({ 
  style, 
  objectType = 'cylinder', 
  height = 2, 
  width = 6, 
  color = '#6366F1', 
  frostingTexture = 'smooth',
  onRotationChange,
  onScaleChange,
  manualRotation = { x: 0, y: 0 },
  manualScale = 1,
  decorations = [],
  textContent = '',
  textColor = '#FFFFFF',
  textPosition = { x: 0, y: 0 },
  isPreviewMode = false,
  arPosition = { x: 0, y: 0, z: -3 },
}) => {
  const animationFrameRef = useRef(null);
  const meshRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const currentObjectTypeRef = useRef(objectType);
  const currentHeightRef = useRef(height);
  const currentWidthRef = useRef(width);
  const currentColorRef = useRef(color);
  const currentFrostingRef = useRef(frostingTexture);
  const baseRotationRef = useRef({ x: 0, y: 0 });
  const baseScaleRef = useRef(1);
  const lastPanRef = useRef({ x: 0, y: 0 });
  const lastPinchRef = useRef(1);
  const decorationsRef = useRef([]);
  const textMeshRef = useRef(null);
  const frostingMeshRef = useRef(null);
  const arPositionRef = useRef(arPosition);
  
  // Pan responder for touch gestures
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        lastPanRef.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
        lastPinchRef.current = 1;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (evt.nativeEvent.touches.length === 1) {
          // Single finger - rotation
          const deltaX = (evt.nativeEvent.pageX - lastPanRef.current.x) * 0.01;
          const deltaY = (evt.nativeEvent.pageY - lastPanRef.current.y) * 0.01;
          
          baseRotationRef.current.y += deltaX;
          baseRotationRef.current.x += deltaY;
          
          if (onRotationChange) {
            onRotationChange(baseRotationRef.current);
          }
          
          lastPanRef.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
        } else if (evt.nativeEvent.touches.length === 2) {
          // Two fingers - pinch to zoom
          const touch1 = evt.nativeEvent.touches[0];
          const touch2 = evt.nativeEvent.touches[1];
          
          const distance = Math.sqrt(
            Math.pow(touch2.pageX - touch1.pageX, 2) + 
            Math.pow(touch2.pageY - touch1.pageY, 2)
          );
          
          if (lastPinchRef.current > 0) {
            const scaleDelta = distance / lastPinchRef.current;
            baseScaleRef.current = Math.max(0.5, Math.min(2.0, baseScaleRef.current * scaleDelta));
            
            if (onScaleChange) {
              onScaleChange(baseScaleRef.current);
            }
          }
          
          lastPinchRef.current = distance;
        }
      },
      onPanResponderRelease: () => {
        lastPanRef.current = { x: 0, y: 0 };
        lastPinchRef.current = 1;
      },
    })
  ).current;
  
  const onGLContextCreate = async (gl) => {
    const { drawingBufferWidth: glWidth, drawingBufferHeight: glHeight } = gl;
    
    // Create scene with lighting
    const { scene, camera } = createSceneWithLighting(glWidth, glHeight);
    
    // Create WebGL renderer with expo-gl context
    // Reduced antialiasing for better performance on mobile devices
    const renderer = new THREE.WebGLRenderer({
      canvas: {
        width: glWidth,
        height: glHeight,
        style: {},
        addEventListener: () => {},
        removeEventListener: () => {},
        clientHeight: glHeight,
        clientWidth: glWidth,
      },
      context: gl,
      antialias: false, // Disabled for better performance
      alpha: true, // Enable transparency
      powerPreference: 'high-performance', // Optimize for performance
    });
    
    renderer.setSize(glWidth, glHeight);
    renderer.setClearColor(0x000000, 0); // Transparent background
    
    // Create 3D object based on type
    // Height and width props are in inches, convert to Three.js units with smaller scale for better visibility
    // Reduced scale to 0.2 (from 0.4) to make objects smaller and fully visible
    const heightInUnits = height * 0.2;
    const widthInUnits = width * 0.2;
    
    // Convert hex color to Three.js color format
    const colorHex = parseInt(color.replace('#', ''), 16);
    
    // Adjust material properties based on frosting texture
    const shininess = frostingTexture === 'smooth' ? 100 : 30;
    const roughness = frostingTexture === 'smooth' ? 0.3 : 0.8;
    
    let mesh;
    switch (objectType) {
      case 'rectangle':
        // Rectangle: use width for width, height for height, depth = width * 0.8
        mesh = createRectangle(widthInUnits, heightInUnits, widthInUnits * 0.8, colorHex, shininess, roughness);
        break;
      case 'cylinder':
        // Cylinder: Match rectangle dimensions - use width for diameter, height for height
        // This makes cylinder the same size as rectangle
        // Reduced segments from 32 to 16 for better performance
        const radius = widthInUnits / 2;
        mesh = createCylinder(radius, radius, heightInUnits, 16, colorHex, shininess, roughness);
        break;
      default:
        // Default to cylinder matching rectangle size
        const defaultRadius = widthInUnits / 2;
        mesh = createCylinder(defaultRadius, defaultRadius, heightInUnits, 16, colorHex, shininess, roughness);
    }
    
    // Position the object - use AR position in preview mode, otherwise fixed position
    const initialPosition = isPreviewMode ? arPosition : { x: 0, y: 0, z: -3 };
    mesh.position.set(initialPosition.x, initialPosition.y, initialPosition.z);
    
    // Make sure camera is looking at the object
    camera.position.set(0, 0, 0);
    camera.lookAt(initialPosition.x, initialPosition.y, initialPosition.z);
    scene.add(mesh);
    meshRef.current = mesh;
    rendererRef.current = renderer;
    sceneRef.current = scene;
    cameraRef.current = camera;
    
    // Create frosting layer on top of cake - attach as child so it rotates with cake
    let frostingMesh;
    const frostingColor = 0xFFFFFF; // White/cream color for frosting
    const frostingShininess = frostingTexture === 'smooth' ? 100 : 30;
    const frostingRoughness = frostingTexture === 'smooth' ? 0.3 : 0.8;
    const frostingHeight = heightInUnits / 2 + 0.01; // Slightly above cake top (local coordinates)
    
    if (objectType === 'cylinder') {
      const radius = widthInUnits / 2;
      const frostingGeometry = new THREE.CylinderGeometry(radius, radius, 0.05, 16);
      const frostingMaterial = new THREE.MeshPhongMaterial({
        color: frostingColor,
        shininess: frostingShininess,
        specular: new THREE.Color(0xffffff),
        emissive: new THREE.Color(0x222222),
      });
      frostingMesh = new THREE.Mesh(frostingGeometry, frostingMaterial);
      // Position relative to cake (local coordinates) - will stick to top when rotated
      frostingMesh.position.set(0, frostingHeight, 0);
    } else {
      // Rectangle cake - frosting as a flat box on top
      const frostingGeometry = new THREE.BoxGeometry(widthInUnits, 0.05, widthInUnits * 0.8);
      const frostingMaterial = new THREE.MeshPhongMaterial({
        color: frostingColor,
        shininess: frostingShininess,
        specular: new THREE.Color(0xffffff),
        emissive: new THREE.Color(0x222222),
      });
      frostingMesh = new THREE.Mesh(frostingGeometry, frostingMaterial);
      // Position relative to cake (local coordinates) - will stick to top when rotated
      frostingMesh.position.set(0, frostingHeight, 0);
    }
    
    // Add frosting as child of cake mesh so it rotates with the cake
    mesh.add(frostingMesh);
    frostingMeshRef.current = frostingMesh;
    
    // Store mesh reference for decoration attachment
    const cakeMeshRef = mesh;
    
    // Store current values
    currentObjectTypeRef.current = objectType;
    currentHeightRef.current = height;
    currentWidthRef.current = width;
    currentColorRef.current = color;
    currentFrostingRef.current = frostingTexture;
    
    // Animation loop - automatic 360 degree rotation with frame rate optimization
    let lastTime = 0;
    const targetFPS = 60;
    const frameInterval = 1000 / targetFPS;
    
    const animate = (currentTime) => {
      animationFrameRef.current = requestAnimationFrame(animate);
      
      // Frame rate limiting for consistent performance
      const deltaTime = currentTime - lastTime;
      if (deltaTime < frameInterval) {
        return;
      }
      lastTime = currentTime - (deltaTime % frameInterval);
      
      if (meshRef.current && rendererRef.current && sceneRef.current && cameraRef.current) {
        // In preview mode, update position based on AR tracking and auto-rotate 360
        if (isPreviewMode) {
          // Use ref for latest AR position to avoid stale closures
          const currentArPos = arPositionRef.current;
          
          // Update position based on AR tracking
          meshRef.current.position.set(currentArPos.x, currentArPos.y, currentArPos.z);
          cameraRef.current.lookAt(currentArPos.x, currentArPos.y, currentArPos.z);
          
          // Auto-rotate 360 degrees in preview mode
          meshRef.current.rotation.y += 0.01; // Continuous rotation on Y axis
          
          // Keep scale
          meshRef.current.scale.set(baseScaleRef.current * manualScale, baseScaleRef.current * manualScale, baseScaleRef.current * manualScale);
        } else {
          // In customization mode, apply manual rotation and scale
          meshRef.current.rotation.x = baseRotationRef.current.x;
          meshRef.current.rotation.y = baseRotationRef.current.y;
          meshRef.current.scale.set(baseScaleRef.current * manualScale, baseScaleRef.current * manualScale, baseScaleRef.current * manualScale);
        }
        
        // Frosting and decorations are now children of the cake mesh, so they automatically rotate and scale with it
        // No manual updates needed for them
        
        // Update text to follow cake rotation and scale (text is a child of cake mesh)
        if (textMeshRef.current) {
          // Text rotates with cake automatically since it's a child
          // But we need to make it face camera
          const cameraPos = cameraRef.current.position;
          textMeshRef.current.lookAt(cameraPos);
        }
        
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        gl.endFrameEXP();
      }
    };
    
    animate(0);
    
    // Cleanup function
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      // Properly dispose of Three.js resources
      if (meshRef.current) {
        if (meshRef.current.geometry) {
          meshRef.current.geometry.dispose();
        }
        if (meshRef.current.material) {
          meshRef.current.material.dispose();
        }
        meshRef.current = null;
      }
      
      // Dispose frosting mesh (it's a child of the mesh, but dispose separately)
      if (frostingMeshRef.current) {
        // Remove from parent first if it exists
        if (frostingMeshRef.current.parent) {
          frostingMeshRef.current.parent.remove(frostingMeshRef.current);
        }
        if (frostingMeshRef.current.geometry) {
          frostingMeshRef.current.geometry.dispose();
        }
        if (frostingMeshRef.current.material) {
          frostingMeshRef.current.material.dispose();
        }
        frostingMeshRef.current = null;
      }
      
      // Dispose text mesh
      if (textMeshRef.current) {
        if (textMeshRef.current.parent) {
          textMeshRef.current.parent.remove(textMeshRef.current);
        }
        if (textMeshRef.current.geometry) {
          textMeshRef.current.geometry.dispose();
        }
        if (textMeshRef.current.material) {
          textMeshRef.current.material.dispose();
        }
        // Dispose outline
        if (textMeshRef.current.children && textMeshRef.current.children.length > 0) {
          textMeshRef.current.children.forEach((child) => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
          });
        }
        textMeshRef.current = null;
      }
      
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
      
      sceneRef.current = null;
      cameraRef.current = null;
    };
  };

  // Update mesh when height, width, or objectType changes
  useEffect(() => {
    if (!meshRef.current || !sceneRef.current) {
      logger.debug('[AR3DView] Mesh or scene not ready yet');
      return;
    }

    const heightInUnits = height * 0.2;
    const widthInUnits = width * 0.2;
    
    // Convert hex color to Three.js color format
    const colorHex = parseInt(color.replace('#', ''), 16);
    const shininess = frostingTexture === 'smooth' ? 100 : 30;
    const roughness = frostingTexture === 'smooth' ? 0.3 : 0.8;
    
    // Check if we need to update
    if (
      currentHeightRef.current === height &&
      currentWidthRef.current === width &&
      currentObjectTypeRef.current === objectType &&
      currentColorRef.current === color &&
      currentFrostingRef.current === frostingTexture
    ) {
      logger.debug('[AR3DView] No changes detected, skipping update');
      return; // No changes needed
    }

    logger.debug('[AR3DView] Updating mesh', {
      previous: { 
        height: currentHeightRef.current, 
        width: currentWidthRef.current, 
        type: currentObjectTypeRef.current,
        color: currentColorRef.current,
        frosting: currentFrostingRef.current,
      },
      new: { height, width, type: objectType, color, frosting: frostingTexture },
      units: { heightInUnits, widthInUnits },
    });

    // Remove old mesh and frosting from scene
    if (meshRef.current) {
      sceneRef.current.remove(meshRef.current);
      
      // Dispose old geometry and material
      if (meshRef.current.geometry) {
        meshRef.current.geometry.dispose();
      }
      if (meshRef.current.material) {
        meshRef.current.material.dispose();
      }
    }
    
    // Remove old frosting (it's a child of the mesh, so it will be removed when mesh is removed)
    // But we need to dispose of it first
    if (frostingMeshRef.current && meshRef.current) {
      meshRef.current.remove(frostingMeshRef.current);
      if (frostingMeshRef.current.geometry) {
        frostingMeshRef.current.geometry.dispose();
      }
      if (frostingMeshRef.current.material) {
        frostingMeshRef.current.material.dispose();
      }
      frostingMeshRef.current = null;
    }

    // Create new mesh with updated dimensions and properties
    let newMesh;
    switch (objectType) {
      case 'rectangle':
        newMesh = createRectangle(widthInUnits, heightInUnits, widthInUnits * 0.8, colorHex, shininess, roughness);
        break;
      case 'cylinder':
        const radius = widthInUnits / 2;
        newMesh = createCylinder(radius, radius, heightInUnits, 16, colorHex, shininess, roughness);
        break;
      default:
        const defaultRadius = widthInUnits / 2;
        newMesh = createCylinder(defaultRadius, defaultRadius, heightInUnits, 16, colorHex, shininess, roughness);
    }

    // Position and add new mesh
    newMesh.position.set(0, 0, -3);
    sceneRef.current.add(newMesh);
    meshRef.current = newMesh;

    // Create new frosting layer - attach as child so it rotates with cake
    const frostingColor = 0xFFFFFF; // White/cream color for frosting
    const frostingShininess = frostingTexture === 'smooth' ? 100 : 30;
    const frostingRoughness = frostingTexture === 'smooth' ? 0.3 : 0.8;
    const frostingHeight = heightInUnits / 2 + 0.01; // Slightly above cake top (local coordinates)
    
    let frostingMesh;
    if (objectType === 'cylinder') {
      const radius = widthInUnits / 2;
      const frostingGeometry = new THREE.CylinderGeometry(radius, radius, 0.05, 16);
      const frostingMaterial = new THREE.MeshPhongMaterial({
        color: frostingColor,
        shininess: frostingShininess,
        specular: new THREE.Color(0xffffff),
        emissive: new THREE.Color(0x222222),
      });
      frostingMesh = new THREE.Mesh(frostingGeometry, frostingMaterial);
      // Position relative to cake (local coordinates) - will stick to top when rotated
      frostingMesh.position.set(0, frostingHeight, 0);
    } else {
      // Rectangle cake - frosting as a flat box on top
      const frostingGeometry = new THREE.BoxGeometry(widthInUnits, 0.05, widthInUnits * 0.8);
      const frostingMaterial = new THREE.MeshPhongMaterial({
        color: frostingColor,
        shininess: frostingShininess,
        specular: new THREE.Color(0xffffff),
        emissive: new THREE.Color(0x222222),
      });
      frostingMesh = new THREE.Mesh(frostingGeometry, frostingMaterial);
      // Position relative to cake (local coordinates) - will stick to top when rotated
      frostingMesh.position.set(0, frostingHeight, 0);
    }
    
    // Add frosting as child of cake mesh so it rotates with the cake
    newMesh.add(frostingMesh);
    frostingMeshRef.current = frostingMesh;

    // Update refs
    currentObjectTypeRef.current = objectType;
    currentHeightRef.current = height;
    currentWidthRef.current = width;
    currentColorRef.current = color;
    currentFrostingRef.current = frostingTexture;
  }, [height, width, objectType, color, frostingTexture]);

  // Update decorations when decorations array changes
  useEffect(() => {
    if (!sceneRef.current || !meshRef.current) return;

    // Remove old decorations (they're children of the mesh now)
    decorationsRef.current.forEach((decoration) => {
      if (decoration.parent) {
        decoration.parent.remove(decoration);
      } else {
        sceneRef.current.remove(decoration);
      }
      if (decoration.geometry) decoration.geometry.dispose();
      if (decoration.material) decoration.material.dispose();
    });
    decorationsRef.current = [];

    // Add new decorations
    if (decorations && decorations.length > 0) {
      decorations.forEach((decorationData) => {
        const decoration = createDecoration(decorationData.type, 0.15);
        
        const heightInUnits = height * 0.2;
        const radius = (width * 0.2) / 2;
        const placement = decorationData.placement || 'top'; // Default to 'top' for backward compatibility
        
        if (placement === 'top') {
          // Place on top of cake - use position values directly (already calculated for grid distribution)
          const yOffset = heightInUnits / 2 + 0.05;
          decoration.position.set(
            decorationData.position.x,
            yOffset + (decorationData.position.y || 0) * 0.1,
            decorationData.position.z
          );
        } else {
          // Place on side of cake
          if (objectType === 'cylinder') {
            // For cylinder: place on curved side using angle for grid distribution
            const angle = decorationData.angle || 0;
            const sideY = decorationData.position.y || 0; // Use position.y directly (already in grid)
            const sideX = Math.cos(angle) * radius;
            const sideZ = Math.sin(angle) * radius;
            decoration.position.set(sideX, sideY, sideZ);
            
            // Rotate decoration to face outward from cylinder
            decoration.rotation.y = angle + Math.PI / 2;
          } else {
            // For rectangle: place on one of the four sides using grid positions
            const side = decorationData.sideIndex !== undefined ? decorationData.sideIndex : 0;
            const depth = widthInUnits * 0.8;
            const sideY = decorationData.position.y || 0; // Use position.y directly (already in grid)
            const sideX = decorationData.position.x || 0; // Use position.x directly (already in grid)
            const sideZ = decorationData.position.z || 0; // Use position.z directly (already in grid)
            
            switch (side) {
              case 0: // Front (positive Z)
                decoration.position.set(
                  sideX,
                  sideY,
                  depth / 2 + 0.05
                );
                decoration.rotation.y = 0;
                break;
              case 1: // Right (positive X)
                decoration.position.set(
                  radius + 0.05,
                  sideY,
                  sideZ
                );
                decoration.rotation.y = Math.PI / 2;
                break;
              case 2: // Back (negative Z)
                decoration.position.set(
                  sideX,
                  sideY,
                  -depth / 2 - 0.05
                );
                decoration.rotation.y = Math.PI;
                break;
              case 3: // Left (negative X)
                decoration.position.set(
                  -radius - 0.05,
                  sideY,
                  sideZ
                );
                decoration.rotation.y = -Math.PI / 2;
                break;
            }
          }
        }
        
        // Add decoration as child of cake mesh so it rotates with the cake
        meshRef.current.add(decoration);
        decorationsRef.current.push(decoration);
      });
    }
  }, [decorations, height, width, objectType]);

  // Update text when text content changes
  useEffect(() => {
    if (!sceneRef.current || !meshRef.current) return;

    // Remove old text (it's a child of the mesh now)
    if (textMeshRef.current) {
      // Remove from parent if it exists
      if (textMeshRef.current.parent) {
        textMeshRef.current.parent.remove(textMeshRef.current);
      } else {
        sceneRef.current.remove(textMeshRef.current);
      }
      
      // Dispose geometry and materials (including outline)
      if (textMeshRef.current.geometry) {
        textMeshRef.current.geometry.dispose();
      }
      if (textMeshRef.current.material) {
        textMeshRef.current.material.dispose();
      }
      
      // Dispose outline if it exists
      if (textMeshRef.current.children && textMeshRef.current.children.length > 0) {
        textMeshRef.current.children.forEach((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        });
      }
      
      textMeshRef.current = null;
    }

    // Add new text if content exists
    if (textContent && textContent.trim()) {
      const textColorHex = parseInt(textColor.replace('#', ''), 16);
      const textMesh = createTextMesh(textContent, textColorHex, 0.4); // Increased size for better visibility
      
      const heightInUnits = height * 0.2;
      const yOffset = heightInUnits / 2 + 0.15; // Position on top of cake, above frosting
      
      // Position text relative to cake (local coordinates)
      textMesh.position.set(
        textPosition.x * 0.3,
        yOffset,
        textPosition.y * 0.3
      );
      
      // Make text face camera initially
      textMesh.lookAt(0, 0, 0);
      
      // Add text as child of cake mesh so it rotates and scales with the cake
      meshRef.current.add(textMesh);
      textMeshRef.current = textMesh;
      
      logger.debug('Text mesh created', { text: textContent, position: textMesh.position });
    }
  }, [textContent, textColor, textPosition, height, objectType]);

  // Initialize rotation and scale refs
  useEffect(() => {
    baseRotationRef.current = { ...manualRotation };
    baseScaleRef.current = manualScale;
  }, []);

  // Update AR position ref when it changes
  useEffect(() => {
    arPositionRef.current = arPosition;
  }, [arPosition]);

  return (
    <View style={[styles.container, style]} {...panResponder.panHandlers}>
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={onGLContextCreate}
      />
    </View>
  );
};

// Optimize memo comparison - only re-render if props actually change
const AR3DView = React.memo(AR3DViewComponent, (prevProps, nextProps) => {
  return (
    prevProps.objectType === nextProps.objectType &&
    prevProps.height === nextProps.height &&
    prevProps.width === nextProps.width &&
    prevProps.color === nextProps.color &&
    prevProps.frostingTexture === nextProps.frostingTexture &&
    JSON.stringify(prevProps.decorations) === JSON.stringify(nextProps.decorations) &&
    prevProps.textContent === nextProps.textContent &&
    prevProps.textColor === nextProps.textColor &&
    JSON.stringify(prevProps.textPosition) === JSON.stringify(nextProps.textPosition) &&
    prevProps.isPreviewMode === nextProps.isPreviewMode &&
    JSON.stringify(prevProps.arPosition) === JSON.stringify(nextProps.arPosition) &&
    prevProps.style === nextProps.style
  );
});

AR3DView.displayName = 'AR3DView';

AR3DView.displayName = 'AR3DView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default AR3DView;

