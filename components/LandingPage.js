import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  StatusBar,
  Dimensions,
  Animated,
  TouchableOpacity,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function LandingPage({ onNavigateToDashboard }) {
  const handleNavigate = useCallback(() => {
    onNavigateToDashboard?.();
  }, [onNavigateToDashboard]);
  // Animation values
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-50)).current;
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const section1Fade = useRef(new Animated.Value(0)).current;
  const section1Slide = useRef(new Animated.Value(30)).current;
  const section2Fade = useRef(new Animated.Value(0)).current;
  const section2Slide = useRef(new Animated.Value(30)).current;
  const section3Fade = useRef(new Animated.Value(0)).current;
  const section3Slide = useRef(new Animated.Value(30)).current;
  const section4Fade = useRef(new Animated.Value(0)).current;
  const section4Slide = useRef(new Animated.Value(30)).current;
  
  // Feature cards animations
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const card4Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timeouts = [];
    
    // Header animation
    const headerAnim = Animated.parallel([
      Animated.timing(headerFade, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(headerSlide, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }),
    ]);
    headerAnim.start();

    // Logo rotation animation (continuous)
    const rotateLoop = Animated.loop(
      Animated.timing(logoRotate, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    rotateLoop.start();

    // Staggered section animations
    timeouts.push(
      setTimeout(() => {
        const section1Anim = Animated.parallel([
          Animated.timing(section1Fade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(section1Slide, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]);
        section1Anim.start();
      }, 300)
    );

    timeouts.push(
      setTimeout(() => {
        const section2Anim = Animated.parallel([
          Animated.timing(section2Fade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(section2Slide, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]);
        section2Anim.start();
      }, 500)
    );

    // Feature cards staggered animation
    timeouts.push(
      setTimeout(() => {
        const cardsAnim = Animated.stagger(100, [
          Animated.spring(card1Anim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.spring(card2Anim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.spring(card3Anim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.spring(card4Anim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]);
        cardsAnim.start();
      }, 700)
    );

    timeouts.push(
      setTimeout(() => {
        const section3Anim = Animated.parallel([
          Animated.timing(section3Fade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(section3Slide, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]);
        section3Anim.start();
      }, 1200)
    );

    timeouts.push(
      setTimeout(() => {
        const section4Anim = Animated.parallel([
          Animated.timing(section4Fade, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(section4Slide, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
          }),
        ]);
        section4Anim.start();
      }, 1400)
    );

    return () => {
      timeouts.forEach(clearTimeout);
      headerAnim.stop();
      rotateLoop.stop();
    };
  }, [
    headerFade,
    headerSlide,
    logoScale,
    logoRotate,
    section1Fade,
    section1Slide,
    section2Fade,
    section2Slide,
    section3Fade,
    section3Slide,
    section4Fade,
    section4Slide,
    card1Anim,
    card2Anim,
    card3Anim,
    card4Anim,
  ]);

  // Memoize interpolated values
  const logoRotation = useMemo(
    () =>
      logoRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
      }),
    [logoRotate]
  );

  const card1Scale = useMemo(
    () =>
      card1Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.8, 1],
      }),
    [card1Anim]
  );

  const card2Scale = useMemo(
    () =>
      card2Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.8, 1],
      }),
    [card2Anim]
  );

  const card3Scale = useMemo(
    () =>
      card3Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.8, 1],
      }),
    [card3Anim]
  );

  const card4Scale = useMemo(
    () =>
      card4Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.8, 1],
      }),
    [card4Anim]
  );
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerFade,
              transform: [{ translateY: headerSlide }],
            },
          ]}
        >
          <View style={styles.logoContainer}>
            <Animated.View
              style={[
                styles.logoCircle,
                {
                  transform: [
                    { scale: logoScale },
                    { rotate: logoRotation },
                  ],
                },
              ]}
            >
              <View style={styles.logoInnerCircle}>
                <Text style={styles.logoText}>AR</Text>
              </View>
            </Animated.View>
          </View>
          <Text style={styles.title}>AR Experience Platform</Text>
          <Text style={styles.subtitle}>
            Next-Generation Augmented Reality Solution
          </Text>
        </Animated.View>

        {/* Purpose Section */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: section1Fade,
              transform: [{ translateY: section1Slide }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>System Purpose</Text>
          <View style={styles.card}>
            <Text style={styles.cardText}>
              This AR Experience Platform is designed to provide cutting-edge 
              augmented reality capabilities for immersive user experiences. 
              The system enables real-time 3D visualization, interactive 
              customization, and seamless integration of virtual elements 
              into the physical world.
            </Text>
          </View>
        </Animated.View>

        {/* Features Grid */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: section2Fade,
              transform: [{ translateY: section2Slide }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>Key Features</Text>
          
          <View style={styles.featuresGrid}>
            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: card1Anim,
                  transform: [{ scale: card1Scale }],
                },
              ]}
            >
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>🎯</Text>
              </View>
              <Text style={styles.featureTitle}>3D Visualization</Text>
              <Text style={styles.featureDescription}>
                High-quality 3D models with realistic rendering
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: card2Anim,
                  transform: [{ scale: card2Scale }],
                },
              ]}
            >
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>✨</Text>
              </View>
              <Text style={styles.featureTitle}>Real-time Customization</Text>
              <Text style={styles.featureDescription}>
                Interactive controls for instant modifications
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: card3Anim,
                  transform: [{ scale: card3Scale }],
                },
              ]}
            >
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>🔧</Text>
              </View>
              <Text style={styles.featureTitle}>Advanced Controls</Text>
              <Text style={styles.featureDescription}>
                Precise manipulation of scale, rotation, and properties
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.featureCard,
                {
                  opacity: card4Anim,
                  transform: [{ scale: card4Scale }],
                },
              ]}
            >
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>📱</Text>
              </View>
              <Text style={styles.featureTitle}>Mobile Optimized</Text>
              <Text style={styles.featureDescription}>
                Smooth performance on iOS and Android devices
              </Text>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Technology Stack */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: section3Fade,
              transform: [{ translateY: section3Slide }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>Technology Stack</Text>
          <View style={styles.card}>
            <View style={styles.techRow}>
              <Text style={styles.techItem}>• React Native</Text>
              <Text style={styles.techItem}>• Expo Framework</Text>
            </View>
            <View style={styles.techRow}>
              <Text style={styles.techItem}>• Three.js</Text>
              <Text style={styles.techItem}>• AR Camera Integration</Text>
            </View>
            <View style={styles.techRow}>
              <Text style={styles.techItem}>• Real-time Rendering</Text>
              <Text style={styles.techItem}>• Gesture Controls</Text>
            </View>
          </View>
        </Animated.View>

        {/* Use Cases */}
        <Animated.View
          style={[
            styles.section,
            {
              opacity: section4Fade,
              transform: [{ translateY: section4Slide }],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>Use Cases</Text>
          <View style={styles.card}>
            <Text style={styles.useCaseItem}>
              🎂 Product Customization - Visualize products in AR before purchase
            </Text>
            <Text style={styles.useCaseItem}>
              🏠 Interior Design - Preview furniture and decorations in real space
            </Text>
            <Text style={styles.useCaseItem}>
              🎓 Education - Interactive 3D learning experiences
            </Text>
            <Text style={styles.useCaseItem}>
              🛍️ E-commerce - Try before you buy with AR preview
            </Text>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Built with modern technologies for the future of digital interaction
          </Text>
        </View>

        {/* Navigation Button */}
        <TouchableOpacity
          style={styles.navigateButton}
          onPress={handleNavigate}
          activeOpacity={0.8}
        >
          <Text style={styles.navigateButtonText}>Open Camera Dashboard →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#6366F1',
    borderTopColor: '#6366F1',
    borderRightColor: '#8B5CF6',
    borderBottomColor: '#6366F1',
    borderLeftColor: '#8B5CF6',
  },
  logoInnerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E1B4B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6366F1',
    letterSpacing: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 18,
    color: '#94A3B8',
    textAlign: 'center',
    fontWeight: '300',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#1E1B4B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2D3561',
  },
  cardText: {
    fontSize: 16,
    color: '#E2E8F0',
    lineHeight: 24,
    fontWeight: '300',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - 60) / 2,
    backgroundColor: '#1E1B4B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2D3561',
    alignItems: 'center',
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2D3561',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIconText: {
    fontSize: 28,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
  },
  techRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  techItem: {
    fontSize: 15,
    color: '#E2E8F0',
    flex: 1,
    fontWeight: '300',
  },
  useCaseItem: {
    fontSize: 15,
    color: '#E2E8F0',
    marginBottom: 12,
    lineHeight: 22,
    fontWeight: '300',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  navigateButton: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 40,
    backgroundColor: '#6366F1',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  navigateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

