import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Animated,
  Dimensions,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Accelerometer } from 'expo-sensors';
import AR3DView from './AR3DView';
import { logger } from '../utils/logger';

const { width, height } = Dimensions.get('window');

export default function Dashboard({ onBack }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraType, setCameraType] = useState('back');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedShape, setDetectedShape] = useState(null); // 'cylinder' or 'rectangle' or 'invalid'
  const [objectHeight, setObjectHeight] = useState(2);
  const [objectWidth, setObjectWidth] = useState(6);
  const [showToolDropdown, setShowToolDropdown] = useState(false);
  const [showInvalidShapeAlert, setShowInvalidShapeAlert] = useState(false);
  const [cakeColor, setCakeColor] = useState('#6366F1'); // Default purple
  const [frostingTexture, setFrostingTexture] = useState('smooth'); // 'smooth' or 'rough'
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [objectRotation, setObjectRotation] = useState({ x: 0, y: 0 });
  const [objectScale, setObjectScale] = useState(1);
  const [decorations, setDecorations] = useState([]); // Array of decoration objects
  const [showDecorationMenu, setShowDecorationMenu] = useState(false);
  const [textContent, setTextContent] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });
  const [showTextEditor, setShowTextEditor] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [arPosition, setArPosition] = useState({ x: 0, y: 0, z: -3 });
  const accelerometerSubscription = useRef(null);
  const cameraRef = useRef(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const cornerAnim = useRef(new Animated.Value(0)).current;
  const analyzingProgress = useRef(new Animated.Value(0)).current;
  const spinnerRotation = useRef(new Animated.Value(0)).current;

  const toggleCamera = useCallback(() => {
    setCameraType((current) => (current === 'back' ? 'front' : 'back'));
  }, []);

  // AR Tracking effect - use accelerometer to simulate camera movement
  useEffect(() => {
    if (isPreviewMode) {
      // Reset manual rotation when entering preview mode
      setObjectRotation({ x: 0, y: 0 });
      setObjectScale(1);
      
      // Subscribe to accelerometer for AR-like movement
      accelerometerSubscription.current = Accelerometer.addListener(({ x, y, z }) => {
        // Convert accelerometer data to AR position offset
        // Use higher sensitivity for more responsive movement
        const sensitivity = 1.0;
        const smoothing = 0.1; // Smoothing factor for gradual movement
        
        setArPosition((prev) => ({
          x: prev.x + (-y * sensitivity - prev.x) * smoothing, // Tilt left/right moves cake left/right
          y: prev.y + (x * sensitivity - prev.y) * smoothing,  // Tilt forward/back moves cake up/down
          z: -3 + (z * 0.2),   // Depth adjustment based on device orientation
        }));
      });
      
      // Set update interval (60fps)
      Accelerometer.setUpdateInterval(16);
    } else {
      // Unsubscribe when exiting preview
      if (accelerometerSubscription.current) {
        accelerometerSubscription.current.remove();
        accelerometerSubscription.current = null;
      }
      // Reset position
      setArPosition({ x: 0, y: 0, z: -3 });
    }

    return () => {
      if (accelerometerSubscription.current) {
        accelerometerSubscription.current.remove();
        accelerometerSubscription.current = null;
      }
    };
  }, [isPreviewMode]);

  const toggleToolDropdown = useCallback(() => {
    setShowToolDropdown((prev) => !prev);
  }, []);

  // Improved shape detection from image
  const detectShape = useCallback(async (imageUri) => {
    // Simulate analysis delay (2-3 seconds)
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Enhanced shape detection simulation
    // In a real implementation, this would use:
    // - TensorFlow.js for ML-based shape recognition
    // - OpenCV for image processing
    // - Vision API for object detection
    // - Custom computer vision algorithms
    
    // Simulate detection with better accuracy
    // Random chance: 70% valid shapes, 30% invalid
    const random = Math.random();
    
    if (random < 0.35) {
      // 35% chance: Cylinder (circle detected)
      return 'cylinder';
    } else if (random < 0.70) {
      // 35% chance: Rectangle (square/rectangle detected)
      return 'rectangle';
    } else {
      // 30% chance: Invalid shape (not circle or rectangle)
      return 'invalid';
    }
    
    // Real implementation would analyze the image:
    // 1. Load image from URI
    // 2. Apply edge detection
    // 3. Detect contours
    // 4. Analyze shape characteristics (circularity, rectangularity)
    // 5. Classify as cylinder, rectangle, or invalid
  }, []);

  const takePicture = useCallback(async () => {
    if (cameraRef.current) {
      try {
        setIsAnalyzing(true);
        analyzingProgress.setValue(0);
        
        // Animate progress
        Animated.timing(analyzingProgress, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: false,
        }).start();
        
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        logger.log('Photo taken:', photo.uri);
        
        // Analyze the captured image to detect shape
        const shape = await detectShape(photo.uri);
        setIsAnalyzing(false);
        logger.log('Detected shape:', shape);
        
        // Validate detected shape
        if (shape === 'invalid') {
          // Show notification for invalid shape
          setShowInvalidShapeAlert(true);
          setDetectedShape(null); // Don't show 3D object for invalid shapes
          
          // Auto-hide alert after 4 seconds
          setTimeout(() => {
            setShowInvalidShapeAlert(false);
          }, 4000);
        } else {
          // Valid shape detected
          setDetectedShape(shape);
          setShowInvalidShapeAlert(false);
        }
      } catch (error) {
        logger.error('Error taking picture:', error);
        setIsAnalyzing(false);
      }
    }
  }, [detectShape, analyzingProgress]);


  useEffect(() => {
    // Scanning line animation
    const scanAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    scanAnimation.start();

    // Corner pulse animation
    const cornerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(cornerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(cornerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    cornerAnimation.start();

    return () => {
      scanAnimation.stop();
      cornerAnimation.stop();
    };
  }, [scanLineAnim, cornerAnim]);

  // Spinner rotation animation when analyzing
  useEffect(() => {
    if (isAnalyzing) {
      const rotation = Animated.loop(
        Animated.timing(spinnerRotation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      rotation.start();
      return () => rotation.stop();
    } else {
      spinnerRotation.setValue(0);
    }
  }, [isAnalyzing, spinnerRotation]);

  // Memoize interpolated values
  const scanLineY = useMemo(
    () =>
      scanLineAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, height * 0.4],
      }),
    [scanLineAnim]
  );

  const cornerOpacity = useMemo(
    () =>
      cornerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 1],
      }),
    [cornerAnim]
  );

  // Memoize overlay dimensions (calculated once)
  // Must be called before any early returns to follow Rules of Hooks
  const overlayDimensions = useMemo(() => {
    const frameWidth = width * 0.75;
    const frameHeight = height * 0.4;
    const frameX = (width - frameWidth) / 2;
    const frameY = (height - frameHeight) / 2 - 50;
    const bottomOverlayHeight = height - frameY - frameHeight;
    return { frameWidth, frameHeight, frameX, frameY, bottomOverlayHeight };
  }, [width, height]);

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Camera permission is required.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={cameraType}
      >
        {/* Overlay with rectangle/angle frame - hide when analyzing or shape detected */}
        {!isAnalyzing && !detectedShape && (
          <View style={styles.overlayContainer}>
            {/* Top darkened area */}
            <View style={[styles.darkOverlay, { height: overlayDimensions.frameY }]} />
            
            {/* Middle row */}
            <View style={styles.middleRow}>
              {/* Left darkened area */}
              <View style={[styles.darkOverlay, { width: overlayDimensions.frameX }]} />
              
              {/* Frame area with rectangle */}
              <View style={[
                styles.frameContainer, 
                { width: overlayDimensions.frameWidth, height: overlayDimensions.frameHeight }
              ]}>
                {/* Corner indicators with angles */}
                <Animated.View
                  style={[
                    styles.corner,
                    styles.topLeft,
                    { opacity: cornerOpacity },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.corner,
                    styles.topRight,
                    { opacity: cornerOpacity },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.corner,
                    styles.bottomLeft,
                    { opacity: cornerOpacity },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.corner,
                    styles.bottomRight,
                    { opacity: cornerOpacity },
                  ]}
                />

                {/* Scanning line animation */}
                <Animated.View
                  style={[
                    styles.scanLine,
                    {
                      transform: [{ translateY: scanLineY }],
                    },
                  ]}
                />

                {/* Guide text */}
                <View style={styles.guideTextContainer}>
                  <Text style={styles.guideText}>Position and Capture</Text>
                </View>
              </View>
              
              {/* Right darkened area */}
              <View style={[styles.darkOverlay, { width: overlayDimensions.frameX }]} />
            </View>
            
            {/* Bottom darkened area - covers full screen to bottom */}
            <View style={[styles.darkOverlay, { height: overlayDimensions.bottomOverlayHeight }]} />
          </View>
        )}
        
        {/* Analyzing overlay */}
        {isAnalyzing && (
          <View style={styles.analyzingContainer}>
            <View style={styles.analyzingContent}>
              <Animated.View 
                style={[
                  styles.analyzingSpinner,
                  {
                    transform: [{
                      rotate: spinnerRotation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg'],
                      }),
                    }],
                  },
                ]}
              >
                <Text style={styles.analyzingSpinnerText}>⟳</Text>
              </Animated.View>
              <Text style={styles.analyzingText}>Analyzing Cake Shape...</Text>
              <View style={styles.progressBarContainer}>
                <Animated.View 
                  style={[
                    styles.progressBar,
                    {
                      width: analyzingProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]} 
                />
              </View>
            </View>
          </View>
        )}
        
        {/* Invalid Shape Notification */}
        {showInvalidShapeAlert && (
          <View style={styles.invalidShapeContainer}>
            <View style={styles.invalidShapeContent}>
              <Text style={styles.invalidShapeIcon}>⚠️</Text>
              <Text style={styles.invalidShapeTitle}>Invalid Shape Detected</Text>
              <Text style={styles.invalidShapeMessage}>
                The captured image is not a valid shape.{'\n'}
                Please capture a Circle or Rectangle cake.
              </Text>
              <TouchableOpacity
                style={styles.invalidShapeButton}
                onPress={() => setShowInvalidShapeAlert(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.invalidShapeButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {/* 3D Object - show after valid shape is detected */}
        {detectedShape && detectedShape !== 'invalid' && (
          <View style={styles.objectContainer}>
            <AR3DView 
              key={`ar-${detectedShape}-${objectHeight}-${cakeColor}-view`}
              style={StyleSheet.absoluteFill} 
              objectType={detectedShape} 
              height={objectHeight}
              width={objectWidth}
              color={cakeColor}
              frostingTexture={frostingTexture}
              manualRotation={objectRotation}
              manualScale={objectScale}
              onRotationChange={setObjectRotation}
              onScaleChange={setObjectScale}
              decorations={decorations}
              textContent={textContent}
              textColor={textColor}
              textPosition={textPosition}
              isPreviewMode={isPreviewMode}
              arPosition={arPosition}
            />
          </View>
        )}
      </CameraView>

      {/* Back Button - Always visible */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={onBack}
        >
          <Text style={styles.controlButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>

      {/* Other Controls - Hide in preview mode */}
      {!isPreviewMode && (
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={toggleCamera}
            activeOpacity={0.7}
          >
            {/* Camera rotate icon - minimal colored shape */}
            <View style={styles.rotateIcon}>
              <View style={styles.rotateIconCircle} />
              <View style={styles.rotateIconArrow} />
            </View>
          </TouchableOpacity>
          
          {/* Tool Button */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={toggleToolDropdown}
            activeOpacity={0.7}
          >
            <Text style={styles.toolButtonText}>⚙</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tool Dropdown Menu */}
      {showToolDropdown && (
        <View style={styles.dropdownContainer}>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              // Increase shape height by 1 inch
              setObjectHeight((prev) => {
                const newHeight = prev + 1;
                logger.debug('[+ Inch] Button clicked', {
                  previousHeight: prev,
                  newHeight,
                  objectType: detectedShape,
                  width: objectWidth,
                });
                return newHeight;
              });
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>+ Inch</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setShowColorPicker(true);
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>Change Color</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              // Toggle frosting texture
              const newTexture = frostingTexture === 'smooth' ? 'rough' : 'smooth';
              setFrostingTexture(newTexture);
              logger.debug('Frosting texture changed', { 
                previous: frostingTexture, 
                new: newTexture 
              });
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>
              Frosting: {frostingTexture === 'smooth' ? 'Switch to Rough' : 'Switch to Smooth'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              // Reset rotation and scale
              setObjectRotation({ x: 0, y: 0 });
              setObjectScale(1);
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>Reset Position</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setShowDecorationMenu(true);
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>Add Decoration</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setShowTextEditor(true);
              setShowToolDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dropdownItemText}>Add Text</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Color Picker */}
      {showColorPicker && (
        <View style={styles.colorPickerContainer}>
          <View style={styles.colorPickerContent}>
            <Text style={styles.colorPickerTitle}>Select Cake Color</Text>
            <View style={styles.colorGrid}>
              {[
                { name: 'Purple', value: '#6366F1' },
                { name: 'Pink', value: '#EC4899' },
                { name: 'Blue', value: '#3B82F6' },
                { name: 'Red', value: '#EF4444' },
                { name: 'Yellow', value: '#FBBF24' },
                { name: 'Green', value: '#10B981' },
                { name: 'Orange', value: '#F97316' },
                { name: 'Brown', value: '#92400E' },
              ].map((color) => (
                <TouchableOpacity
                  key={color.value}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color.value },
                    cakeColor === color.value && styles.colorOptionSelected,
                  ]}
                  onPress={() => {
                    setCakeColor(color.value);
                    setShowColorPicker(false);
                  }}
                  activeOpacity={0.7}
                >
                  {cakeColor === color.value && (
                    <Text style={styles.colorCheckmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.colorPickerCloseButton}
              onPress={() => setShowColorPicker(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.colorPickerCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Reset Button - Only show when shape is detected, not in preview, and no menus open */}
      {detectedShape && detectedShape !== 'invalid' && !isPreviewMode && !showDecorationMenu && !showTextEditor && !showColorPicker && (
        <View style={styles.resetButtonContainer}>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => {
              // Reset all customization to defaults
              setObjectHeight(2);
              setObjectWidth(6);
              setCakeColor('#6366F1');
              setFrostingTexture('smooth');
              setObjectRotation({ x: 0, y: 0 });
              setObjectScale(1);
              setDecorations([]);
              setTextContent('');
              setTextPosition({ x: 0, y: 0 });
              setTextColor('#FFFFFF');
              // Reset detected shape to show camera overlay again
              setDetectedShape(null);
              setIsAnalyzing(false);
              setIsPreviewMode(false);
              setArPosition({ x: 0, y: 0, z: -3 });
              logger.debug('Reset design clicked - returning to capture mode');
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.resetButtonText}>Reset Design</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Finish Button - Separate, prominent button */}
      {detectedShape && detectedShape !== 'invalid' && !isPreviewMode && !showDecorationMenu && !showTextEditor && !showColorPicker && (
        <View style={styles.finishButtonContainer}>
          <TouchableOpacity
            style={styles.finishButton}
            onPress={() => {
              setIsPreviewMode(true);
              setShowToolDropdown(false);
              setShowDecorationMenu(false);
              setShowTextEditor(false);
              setShowColorPicker(false);
              logger.debug('Finish customization - entering preview mode');
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.finishButtonText}>✓ Finish Customization</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Exit Preview Button - Show in preview mode */}
      {isPreviewMode && (
        <View style={styles.previewControlsContainer}>
          <TouchableOpacity
            style={styles.exitPreviewButton}
            onPress={() => {
              setIsPreviewMode(false);
              setArPosition({ x: 0, y: 0, z: -3 }); // Reset AR position
              logger.debug('Exiting preview mode');
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.exitPreviewButtonText}>Exit Preview</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Decoration Menu */}
      {showDecorationMenu && (
        <View style={styles.decorationMenuContainer}>
          <View style={styles.decorationMenuContent}>
            <Text style={styles.decorationMenuTitle}>Add Decoration</Text>
            <Text style={styles.decorationMenuSubtitle}>
              Total: {decorations.length} decorations
            </Text>
            <View style={styles.decorationGrid}>
              {[
                { type: 'cherry', icon: '🍒', name: 'Cherry' },
                { type: 'strawberry', icon: '🍓', name: 'Strawberry' },
                { type: 'chocolate', icon: '🍫', name: 'Chocolate' },
                { type: 'star', icon: '⭐', name: 'Star' },
                { type: 'candle', icon: '🕯️', name: 'Candle' },
                { type: 'sprinkle', icon: '✨', name: 'Sprinkle' },
                { type: 'flower', icon: '🌸', name: 'Flower' },
                { type: 'heart', icon: '❤️', name: 'Heart' },
                { type: 'balloon', icon: '🎈', name: 'Balloon' },
                { type: 'confetti', icon: '🎊', name: 'Confetti' },
                { type: 'number', icon: '🔢', name: 'Number' },
                { type: 'bow', icon: '🎀', name: 'Bow' },
                { type: 'candy', icon: '🍬', name: 'Candy' },
                { type: 'cookie', icon: '🍪', name: 'Cookie' },
                { type: 'berry', icon: '🫐', name: 'Berry' },
              ].map((decoration) => (
                <TouchableOpacity
                  key={decoration.type}
                  style={styles.decorationOption}
                  onPress={() => {
                    // Calculate optimal distribution to fill entire cake surface
                    const heightInUnits = objectHeight * 0.2;
                    const widthInUnits = objectWidth * 0.2;
                    const radius = widthInUnits / 2;
                    const depth = widthInUnits * 0.8;
                    
                    // Calculate grid spacing for even distribution
                    let newDecorations = [];
                    
                    if (detectedShape === 'cylinder') {
                      // CYLINDER: Fill entire surface (top + sides)
                      // Top: Grid pattern in circular arrangement
                      const topRows = 3; // Number of concentric circles
                      const topPerRow = 8; // Decorations per circle
                      
                      for (let row = 0; row < topRows; row++) {
                        const rowRadius = (radius * 0.7) * ((row + 1) / topRows); // 70% of radius, evenly spaced
                        for (let i = 0; i < topPerRow; i++) {
                          const angle = (i / topPerRow) * Math.PI * 2;
                          const x = Math.cos(angle) * rowRadius;
                          const z = Math.sin(angle) * rowRadius;
                          newDecorations.push({
                            id: Date.now() + Math.random() + newDecorations.length,
                            type: decoration.type,
                            placement: 'top',
                            position: { x, y: 0, z },
                            angle: 0,
                            sideIndex: undefined,
                          });
                        }
                      }
                      
                      // Sides: Grid pattern around circumference and height
                      const sideRings = 4; // Horizontal rings around cylinder
                      const sidePerRing = 12; // Decorations per ring
                      
                      for (let ring = 0; ring < sideRings; ring++) {
                        const ringY = (heightInUnits * 0.6) * ((ring / (sideRings - 1)) - 0.5); // Distribute along height
                        for (let i = 0; i < sidePerRing; i++) {
                          const angle = (i / sidePerRing) * Math.PI * 2;
                          newDecorations.push({
                            id: Date.now() + Math.random() + newDecorations.length,
                            type: decoration.type,
                            placement: 'side',
                            position: { x: 0, y: ringY, z: 0 },
                            angle: angle,
                            sideIndex: undefined,
                          });
                        }
                      }
                    } else {
                      // RECTANGLE: Fill entire surface (top + 4 sides)
                      // Top: Grid pattern
                      const topCols = 5; // Columns
                      const topRows = 4; // Rows
                      
                      for (let col = 0; col < topCols; col++) {
                        for (let row = 0; row < topRows; row++) {
                          const x = (widthInUnits * 0.6) * ((col / (topCols - 1)) - 0.5);
                          const z = (depth * 0.6) * ((row / (topRows - 1)) - 0.5);
                          newDecorations.push({
                            id: Date.now() + Math.random() + newDecorations.length,
                            type: decoration.type,
                            placement: 'top',
                            position: { x, y: 0, z },
                            angle: 0,
                            sideIndex: undefined,
                          });
                        }
                      }
                      
                      // Sides: Grid pattern on each of 4 sides
                      const sideRows = 4; // Vertical rows
                      const sideCols = 3; // Horizontal columns per side
                      
                      for (let side = 0; side < 4; side++) {
                        for (let row = 0; row < sideRows; row++) {
                          for (let col = 0; col < sideCols; col++) {
                            const sideY = (heightInUnits * 0.6) * ((row / (sideRows - 1)) - 0.5);
                            const sideX = (widthInUnits * 0.5) * ((col / (sideCols - 1)) - 0.5);
                            const sideZ = (depth * 0.5) * ((col / (sideCols - 1)) - 0.5);
                            
                            newDecorations.push({
                              id: Date.now() + Math.random() + newDecorations.length,
                              type: decoration.type,
                              placement: 'side',
                              position: { x: sideX, y: sideY, z: sideZ },
                              angle: 0,
                              sideIndex: side,
                            });
                          }
                        }
                      }
                    }
                    
                    setDecorations((prev) => [...prev, ...newDecorations]);
                    logger.debug(`Added ${newDecorations.length} ${decoration.type} decorations to fill entire ${detectedShape} surface`, newDecorations);
                  }}
                  disabled={false}
                  activeOpacity={0.7}
                >
                  <Text style={styles.decorationIcon}>{decoration.icon}</Text>
                  <Text style={styles.decorationName}>{decoration.name}</Text>
                  <Text style={styles.decorationCount}>
                    {decorations.filter(d => d.type === decoration.type).length}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.decorationMenuCloseButton}
              onPress={() => setShowDecorationMenu(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.decorationMenuCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Text Editor */}
      {showTextEditor && (
        <View style={styles.textEditorContainer}>
          <View style={styles.textEditorContent}>
            <Text style={styles.textEditorTitle}>Add Text</Text>
            <View style={styles.textInputContainer}>
              <Text style={styles.textInputLabel}>Text:</Text>
              <TextInput
                style={styles.textInput}
                value={textContent}
                onChangeText={setTextContent}
                placeholder="Enter text (e.g., Happy Birthday)"
                placeholderTextColor="#999"
              />
            </View>
            <View style={styles.textColorContainer}>
              <Text style={styles.textInputLabel}>Text Color:</Text>
              <View style={styles.textColorGrid}>
                {[
                  { name: 'White', value: '#FFFFFF' },
                  { name: 'Black', value: '#000000' },
                  { name: 'Red', value: '#EF4444' },
                  { name: 'Blue', value: '#3B82F6' },
                  { name: 'Yellow', value: '#FBBF24' },
                  { name: 'Pink', value: '#EC4899' },
                ].map((color) => (
                  <TouchableOpacity
                    key={color.value}
                    style={[
                      styles.textColorOption,
                      { backgroundColor: color.value },
                      textColor === color.value && styles.textColorOptionSelected,
                    ]}
                    onPress={() => setTextColor(color.value)}
                    activeOpacity={0.7}
                  >
                    {textColor === color.value && (
                      <Text style={styles.textColorCheckmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.textEditorButtons}>
              <TouchableOpacity
                style={[styles.textEditorButton, styles.textEditorButtonCancel]}
                onPress={() => setShowTextEditor(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.textEditorButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.textEditorButton, styles.textEditorButtonSave]}
                onPress={() => {
                  if (textContent.trim()) {
                    logger.debug('Text added', { text: textContent, color: textColor });
                    setShowTextEditor(false);
                  } else {
                    // Clear text if empty
                    setTextContent('');
                    setShowTextEditor(false);
                  }
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.textEditorButtonText}>Save</Text>
              </TouchableOpacity>
              {textContent && (
                <TouchableOpacity
                  style={[styles.textEditorButton, { backgroundColor: '#EF4444', marginTop: 8 }]}
                  onPress={() => {
                    setTextContent('');
                    setShowTextEditor(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.textEditorButtonText}>Remove Text</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Camera Capture Button - Only show when no object is detected */}
      {!detectedShape && (
        <View style={styles.captureButtonContainer}>
          <TouchableOpacity
            style={styles.captureButton}
            onPress={takePicture}
            activeOpacity={0.8}
          >
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </View>
      )}


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlayContainer: {
    flex: 1,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    elevation: 0,
    pointerEvents: 'box-none',
  },
  objectContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    elevation: 1,
    overflow: 'visible',
  },
  darkOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    pointerEvents: 'none',
  },
  middleRow: {
    flexDirection: 'row',
  },
  frameContainer: {
    borderWidth: 2,
    borderColor: '#6366F1',
    borderRadius: 12,
    position: 'relative',
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#6366F1',
  },
  topLeft: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#6366F1',
    opacity: 0.8,
  },
  guideTextContainer: {
    position: 'absolute',
    bottom: -40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  guideText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  controls: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 1000,
    elevation: 1000,
  },
  controlButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    zIndex: 1001,
    elevation: 1001,
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  iconButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1001,
    elevation: 1001,
  },
  toolButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  controlRow: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'column',
    gap: 12,
    alignItems: 'flex-end',
    zIndex: 1001,
    elevation: 1001,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 110,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 8,
    paddingVertical: 8,
    minWidth: 150,
    zIndex: 1002,
    elevation: 1002,
    borderWidth: 1,
    borderColor: '#6366F1',
  },
  dropdownItem: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  dropdownItemText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  rotateIcon: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  rotateIconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  rotateIconArrow: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 6,
    height: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  message: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  captureButtonContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 9999,
    pointerEvents: 'box-none',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    borderWidth: 4,
    borderColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 10000,
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
  },
  objectToggleContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 9999,
    gap: 12,
  },
  objectToggleButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  objectToggleButtonActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    borderColor: '#8B5CF6',
  },
  objectTypeButton: {
    marginTop: 8,
    borderColor: '#8B5CF6',
  },
  objectToggleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  analyzingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  analyzingContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyzingSpinner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#6366F1',
    borderTopColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  analyzingSpinnerText: {
    fontSize: 40,
    color: '#6366F1',
  },
  analyzingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 30,
    textAlign: 'center',
  },
  progressBarContainer: {
    width: width * 0.7,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 2,
  },
  invalidShapeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    elevation: 2000,
  },
  invalidShapeContent: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    maxWidth: width * 0.8,
    borderWidth: 2,
    borderColor: '#EF4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  invalidShapeIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  invalidShapeTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  invalidShapeMessage: {
    color: '#E5E7EB',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  invalidShapeButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  invalidShapeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  colorPickerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    elevation: 2000,
  },
  colorPickerContent: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    maxWidth: width * 0.85,
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  colorPickerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
    width: '100%',
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderColor: '#FFFFFF',
    borderWidth: 3,
  },
  colorCheckmark: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  colorPickerCloseButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  colorPickerCloseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  resetButtonContainer: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
    elevation: 1001,
  },
  resetButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#EF4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  finishButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1002,
    elevation: 1002,
  },
  finishButton: {
    backgroundColor: 'rgba(34, 197, 94, 0.95)',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#22C55E',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 200,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  decorationMenuContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    elevation: 2000,
  },
  decorationMenuContent: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 16,
    padding: 24,
    maxWidth: width * 0.9,
    maxHeight: height * 0.8,
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  decorationMenuTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  decorationMenuSubtitle: {
    color: '#E5E7EB',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  decorationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  decorationOption: {
    width: 80,
    height: 90,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  decorationOptionDisabled: {
    opacity: 0.5,
    borderColor: '#666',
  },
  decorationIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  decorationName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  decorationCount: {
    color: '#E5E7EB',
    fontSize: 10,
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 2,
  },
  decorationList: {
    marginTop: 20,
    marginBottom: 20,
  },
  decorationListTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  decorationListItem: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  decorationListItemText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  decorationMenuCloseButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'center',
  },
  decorationMenuCloseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  textEditorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    elevation: 2000,
  },
  textEditorContent: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 16,
    padding: 24,
    maxWidth: width * 0.85,
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  textEditorTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  textInputContainer: {
    marginBottom: 20,
  },
  textInputLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#6366F1',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
  },
  textColorContainer: {
    marginBottom: 20,
  },
  textColorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  textColorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textColorOptionSelected: {
    borderColor: '#FFFFFF',
  },
  textColorCheckmark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  textEditorButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  textEditorButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  textEditorButtonCancel: {
    backgroundColor: 'rgba(107, 114, 128, 0.5)',
  },
  textEditorButtonSave: {
    backgroundColor: '#6366F1',
  },
  textEditorButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

