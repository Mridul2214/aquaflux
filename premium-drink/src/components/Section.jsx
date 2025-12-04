import { useState, useEffect, useRef, Suspense, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, OrbitControls, RoundedBox, MeshTransmissionMaterial } from '@react-three/drei';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import * as THREE from 'three';
import { ParticleField } from './ParticleField';
import './section.css';

/* -------------------- BubbleParticles -------------------- */
const BubbleParticles = ({ count = 50, color = '#00ff88' }) => {
  const mesh = useRef(null);

  const bubbles = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      arr[i3] = (Math.random() - 0.5) * 8; // x position
      arr[i3 + 1] = (Math.random() - 0.5) * 8 - 4; // y position (start lower)
      arr[i3 + 2] = (Math.random() - 0.5) * 8; // z position
    }
    return arr;
  }, [count]);

  const velocities = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * 0.01 + 0.005; // upward velocity
    }
    return arr;
  }, [count]);

  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * 0.05 + 0.02; // bubble sizes
    }
    return arr;
  }, [count]);

  const circleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Create circular gradient
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  useFrame((state) => {
    if (!mesh.current) return;

    const pos = mesh.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Move bubbles upward
      pos[i3 + 1] += velocities[i];

      // Reset bubble when it goes too high
      if (pos[i3 + 1] > 6) {
        pos[i3 + 1] = -6;
        pos[i3] = (Math.random() - 0.5) * 8;
        pos[i3 + 2] = (Math.random() - 0.5) * 8;
      }

      // Add slight horizontal drift
      pos[i3] += Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.002;
      pos[i3 + 2] += Math.cos(state.clock.elapsedTime * 0.3 + i) * 0.002;
    }

    mesh.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={bubbles}
          count={bubbles.length / 3}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={circleTexture}
        color={color}
        size={0.15}
        sizeAttenuation
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        alphaTest={0.001}
      />
    </points>
  );
};

/* -------------------- DrinkBottle -------------------- */
const DrinkBottle = ({ color = '#00ff88', glowColor = '#00ff88', position = [0, 0, 0], rotation = [0, 0, 0], isInView }) => {
  const bottleRef = useRef();
  const liquidRef = useRef();

  useFrame((state) => {
    if (bottleRef.current && isInView) {
      bottleRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      bottleRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
    }
  });

  return (
    <group ref={bottleRef} position={position} rotation={rotation}>
      <RoundedBox args={[0.8, 2.5, 0.8]} radius={0.15} smoothness={4}>
        <MeshTransmissionMaterial
          backside
          samples={16}
          resolution={256}
          transmission={0.95}
          roughness={0.05}
          thickness={0.5}
          ior={1.5}
          chromaticAberration={0.06}
          anisotropy={0.1}
          distortion={0.1}
          distortionScale={0.3}
          color="#ffffff"
        />
      </RoundedBox>

      <mesh ref={liquidRef} position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 1.8, 32]} />
        <meshStandardMaterial 
          color={color} 
          transparent 
          opacity={0.8} 
          emissive={glowColor} 
          emissiveIntensity={0.3} 
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.25, 0.3, 0.3, 32]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      <pointLight color={glowColor} intensity={3} distance={4} position={[0, 0, 0.5]} />
    </group>
  );
};

/* -------------------- Scene3D -------------------- */
const Scene3D = ({ flavorColor, glowColor, isInView }) => (
  <div className="scene-3d-container">
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.1} />
        <directionalLight position={[5, 5, 5]} intensity={0.3} />
        <spotLight position={[0, 10, 0]} angle={0.2} penumbra={1} intensity={1.5} color={glowColor} />
        <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
          <DrinkBottle color={flavorColor} glowColor={glowColor} isInView={isInView} />
        </Float>
        <ParticleField count={300} color={flavorColor} size={0.01} />
        <BubbleParticles count={250} color={flavorColor} />
        <Environment preset="night" />
      </Suspense>
    </Canvas>
  </div>
);

/* -------------------- Navigation -------------------- */
const flavors = [
  { id: 'apple', name: 'Apple', color: 'hsl(120 70% 45%)' },
  { id: 'orange', name: 'Orange', color: 'hsl(30 100% 55%)' },
  { id: 'berry', name: 'Berry', color: 'hsl(280 80% 55%)' },
  { id: 'lemon', name: 'Lemon', color: 'hsl(50 100% 55%)' },
  { id: 'watermelon', name: 'Watermelon', color: 'hsl(340 85% 60%)' },
];

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'glass py-4' : 'py-6'}`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          <motion.a href="#" className="text-2xl font-display font-bold text-white text-glow-subtle" whileHover={{ scale: 1.05 }}>
            SURGE
          </motion.a>

          <div className="hidden lg:flex items-center gap-8">
            {flavors.map((flavor) => (
              <motion.a
                key={flavor.id}
                href={`#${flavor.id}`}
                className="relative text-sm font-body uppercase tracking-widest text-white/70 hover:text-white transition-colors"
                whileHover={{ scale: 1.1 }}
              >
                <span className="relative z-10">{flavor.name}</span>
                <motion.span
                  className="absolute -bottom-1 left-0 h-0.5 rounded-full"
                  style={{ backgroundColor: flavor.color }}
                  initial={{ width: 0 }}
                  whileHover={{ width: '100%' }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
            ))}
          </div>

          <motion.button
            className="hidden lg:block px-6 py-2 bg-primary text-primary-foreground font-display text-xs uppercase tracking-widest rounded-full"
            whileHover={{ scale: 1.05, boxShadow: '0 0 30px hsl(160 100% 50% / 0.4)' }}
            whileTap={{ scale: 0.95 }}
          >
            Shop Now
          </motion.button>

          <button className="lg:hidden flex flex-col gap-1.5 p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <motion.span className="w-6 h-0.5 bg-white rounded-full" animate={{ rotate: isMenuOpen ? 45 : 0, y: isMenuOpen ? 8 : 0 }} />
            <motion.span className="w-6 h-0.5 bg-white rounded-full" animate={{ opacity: isMenuOpen ? 0 : 1 }} />
            <motion.span className="w-6 h-0.5 bg-white rounded-full" animate={{ rotate: isMenuOpen ? -45 : 0, y: isMenuOpen ? -8 : 0 }} />
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div className="fixed inset-0 z-40 glass lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex flex-col items-center justify-center min-h-screen gap-8">
              {flavors.map((flavor, index) => (
                <motion.a
                  key={flavor.id}
                  href={`#${flavor.id}`}
                  className="text-3xl font-display font-bold"
                  style={{ color: flavor.color }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {flavor.name}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const Home = () => {
  const flavorData = [
    {
      id: 'apple',
      name: 'APPLE',
      tagline: 'PREMIUM COLLECTION',
      subtitle: 'Crisp & Refreshing',
      description: 'A burst of fresh green apple with subtle hints of tartness. Each sip delivers the perfect balance of sweetness and invigorating freshness.',
      color: '#7fff0f',
      glowColor: '#7fff0f',
      bgColor: 'hsl(120 40% 95%)',
      bgImage: '/apple-splash.jpg',
    },
    {
      id: 'orange',
      name: 'ORANGE',
      tagline: 'PREMIUM COLLECTION',
      subtitle: 'Vibrant & Energetic',
      description: 'Suggested citrus explosion that awakens your senses. Pure orange essence combined with a subtle spark of zesty freshness.',
      color: '#ffa500',
      glowColor: '#ffa500',
      bgColor: 'hsl(30 40% 95%)',
      bgImage: '/orange-splash.jpg',
    },
    {
      id: 'lemon',
      name: 'LEMON',
      tagline: 'PREMIUM COLLECTION',
      subtitle: 'Zesty & Bright',
      description: 'Electric citrus sensation that lights up your taste buds. Sharp, tangy, and impossibly refreshing.',
      color: '#ffff00',
      glowColor: '#ffff00',
      bgColor: 'hsl(50 40% 95%)',
      bgImage: '/lemon-splash.jpg',
    },
    {
      id: 'berry',
      name: 'BERRY',
      tagline: 'PREMIUM COLLECTION',
      subtitle: 'Bold & Mysterious',
      description: 'A symphony of wild berries dancing on your palate. Deep, rich flavors with an enchanting purple allure.',
      color: '#ff00ff',
      glowColor: '#ff00ff',
      bgColor: 'hsl(280 40% 95%)',
      bgImage: '/berry-splash.jpg',
    },
    {
      id: 'watermelon',
      name: 'WATERMELON',
      tagline: 'PREMIUM COLLECTION',
      subtitle: 'Sweet & Refreshing',
      description: 'Summer in a bottle. Juicy watermelon waves wash over you with every sip. Cool and hydrating.',
      color: '#ff6b6b',
      glowColor: '#ff6b6b',
      bgColor: 'hsl(340 40% 95%)',
      bgImage: '/watermelon-splash.jpg',
    },
  ];

  return (
    <div className="relative bg-black min-h-screen">
      <Navigation />
      <div className="pt-24">
        {flavorData.map((flavor, index) => (
          <FlavorSection key={flavor.id} {...flavor} index={index} />
        ))}
      </div>
    </div>
  );
};

/* -------------------- FlavorSection -------------------- */
const FlavorSection = ({ id, name, tagline, subtitle, description, color, glowColor, bgColor, bgImage, index }) => {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.4 });
  const isContentInView = useInView(contentRef, { amount: 0.6 });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['20%', '-20%']);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.9, 1, 1, 0.9]);

  return (
    <section 
      ref={sectionRef} 
      id={id} 
      className="flavor-section"
      style={{ '--bg-color': bgColor }}
    >
      {/* Black Vignette */}
      <div className="flavor-bg-wrapper">
        <div 
          className="flavor-bg-image"
          style={{ 
            backgroundImage: `url(${bgImage})`
          }}
        />
        {/* Double Vignette Effect */}
        <div className="flavor-vignette flavor-vignette-1" />
        <div className="flavor-vignette flavor-vignette-2" />
        <div className="flavor-vignette flavor-vignette-3" />
      </div>

      {/* Animated Container */}
      <motion.div 
        className="flavor-content-wrapper"
        style={{ opacity, scale, y }}
      >
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center w-full max-w-7xl mx-auto ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}>
          {/* Text Content */}
          <motion.div
            ref={contentRef}
            className={`relative z-20 ${index % 2 === 1 ? 'lg:col-start-2' : ''}`}
            initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
            animate={{
              opacity: isContentInView ? 1 : 0,
              x: isContentInView ? 0 : (index % 2 === 0 ? -50 : 50)
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.p
              className="text-sm font-mono uppercase tracking-[0.3em] mb-6 text-white/70"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: isContentInView ? 1 : 0, y: isContentInView ? 0 : -20 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {tagline}
            </motion.p>

            <motion.h2
              className="flavor-title"
              style={{ '--flavor-color': color }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: isContentInView ? 1 : 0,
                scale: isContentInView ? 1 : 0.8
              }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            >
              {name}
            </motion.h2>

            <motion.h3
              className="text-4xl md:text-5xl font-light mb-10 text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isContentInView ? 1 : 0, y: isContentInView ? 0 : 20 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {subtitle}
            </motion.h3>

            <motion.p
              className="text-xl max-w-2xl text-white/80 leading-relaxed mb-12 font-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: isContentInView ? 1 : 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              {description}
            </motion.p>

            <motion.button
              className="flavor-button"
              style={{ '--flavor-color': color }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isContentInView ? 1 : 0, y: isContentInView ? 0 : 20 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              whileHover={{
                scale: 1.05,
                boxShadow: `0 0 40px ${color}40`
              }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10">EXPLORE FLAVOR</span>
              <motion.span
                className="absolute inset-0 bg-current"
                initial={{ scaleX: 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
                style={{ transformOrigin: 'left' }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                EXPLORE FLAVOR
              </span>
            </motion.button>
          </motion.div>

          {/* 3D Bottle */}
          <div className={`flavor-bottle-container ${index % 2 === 1 ? 'lg:col-start-1 from-right' : 'from-left'}`}>
            {isInView && <Scene3D flavorColor={color} glowColor={glowColor} isInView={isInView} />}

            {/* Bottle Glow Effect */}
            <motion.div
              className="flavor-bottle-glow"
              style={{
                background: `radial-gradient(circle at center, ${color}20 0%, transparent 70%)`
              }}
              animate={{
                opacity: isInView ? [0.3, 0.6, 0.3] : 0,
                scale: isInView ? [1, 1.1, 1] : 1
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Home;