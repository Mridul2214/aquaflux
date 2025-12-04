import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Float, Environment, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { ParticleField } from './ParticleField';
import './Landing.css'; // Import the CSS file

const HeroSphere = () => (
  <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
    <Sphere args={[1, 64, 64]}>
      <MeshDistortMaterial color="#00ff88" distort={0.4} speed={2} roughness={0} metalness={0.8} />
    </Sphere>
  </Float>
);

export const Landing = () => {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  return (
    <div ref={containerRef} className="home-container">
      {/* Background gradient */}
      <div className="home-bg" />

      {/* Animated Glow */}
      <motion.div
        className="home-glow"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* 3D Scene */}
      <div className="home-canvas">
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
          <ambientLight intensity={0.2} />
          <spotLight position={[10, 10, 10]} angle={0.15} intensity={1} />
          <pointLight position={[-10, -10, -10]} color="#ff00ff" intensity={0.5} />
          <HeroSphere />
          <ParticleField count={400} color="#00ff88" size={0.02} />
          <Environment preset="night" />
        </Canvas>
      </div>

      {/* Text Content */}
      <motion.div className="home-text" style={{ y, opacity, scale }}>
        <motion.span className="home-subtitle" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          Premium Refreshment
        </motion.span>

        <motion.h1 className="home-title" initial={{ opacity: 0, y: 100, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.2 }}>
          <span className="block">PURE</span>
          <span className="block">ENERGY</span>
        </motion.h1>

        <motion.p className="home-description" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          Experience the future of hydration. Five extraordinary flavors crafted for the bold.
        </motion.p>
      </motion.div>

      <div className="home-noise" />
    </div>
  );
};
