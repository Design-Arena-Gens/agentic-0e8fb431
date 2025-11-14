'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './page.module.css';

interface Snowflake {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  opacity: number;
}

interface GroundSnow {
  x: number;
  height: number;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  brightness: number;
  sparklePhase: number;
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);
  const [groundSnow, setGroundSnow] = useState<Map<number, number>>(new Map());
  const [stars, setStars] = useState<Star[]>([]);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    // Initialize stars
    const initialStars: Star[] = [];
    for (let i = 0; i < 100; i++) {
      initialStars.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight * 0.6,
        size: Math.random() * 2 + 1,
        brightness: Math.random(),
        sparklePhase: Math.random() * Math.PI * 2,
      });
    }
    setStars(initialStars);

    // Initialize snowflakes
    const initialFlakes: Snowflake[] = [];
    for (let i = 0; i < 150; i++) {
      initialFlakes.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 3 + 2,
        speed: Math.random() * 1 + 0.5,
        drift: Math.random() * 0.5 - 0.25,
        opacity: Math.random() * 0.6 + 0.4,
      });
    }
    setSnowflakes(initialFlakes);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update and draw stars with sparkle effect
      setStars(prevStars => {
        return prevStars.map(star => {
          const newPhase = star.sparklePhase + 0.02;
          const sparkle = Math.sin(newPhase) * 0.5 + 0.5;
          const shouldSparkle = Math.random() < 0.005;

          ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness * (shouldSparkle ? 1 : sparkle * 0.7 + 0.3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();

          if (shouldSparkle) {
            ctx.fillStyle = `rgba(255, 255, 255, 0.3)`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2);
            ctx.fill();
          }

          return { ...star, sparklePhase: newPhase };
        });
      });

      // Update and draw snowflakes
      setSnowflakes(prevFlakes => {
        const newGroundSnow = new Map(groundSnow);

        return prevFlakes.map(flake => {
          let newY = flake.y + flake.speed;
          let newX = flake.x + flake.drift;

          // Check if snowflake hit ground or trees
          const groundLevel = canvas.height - 80;
          const gridX = Math.floor(newX / 10);
          const currentGroundHeight = newGroundSnow.get(gridX) || 0;

          if (newY >= groundLevel - currentGroundHeight) {
            // Accumulate snow
            newGroundSnow.set(gridX, Math.min(currentGroundHeight + 0.5, 40));
            // Reset snowflake
            newY = -10;
            newX = Math.random() * canvas.width;
          }

          if (newX > canvas.width) newX = 0;
          if (newX < 0) newX = canvas.width;

          // Draw snowflake
          ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
          ctx.fill();

          return { ...flake, x: newX, y: newY };
        });
      });

      // Draw ground snow mounds
      ctx.fillStyle = '#f0f8ff';
      groundSnow.forEach((height, gridX) => {
        const x = gridX * 10;
        const groundLevel = canvas.height - 80;

        // Draw rounded mound
        ctx.beginPath();
        ctx.ellipse(x + 5, groundLevel - height, 8, height, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [snowflakes, groundSnow, stars]);

  return (
    <main className={styles.main}>
      <canvas ref={canvasRef} className={styles.canvas} />

      {/* Moon */}
      <div className={styles.moon}></div>

      {/* Santa's Sleigh */}
      <div className={styles.sleighContainer}>
        <svg className={styles.sleigh} viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
          {/* Reindeer 1 */}
          <g transform="translate(0, 20)">
            <ellipse cx="15" cy="25" rx="8" ry="6" fill="#8B4513"/>
            <circle cx="13" cy="23" r="1.5" fill="#000"/>
            <path d="M 12 18 L 10 12 M 18 18 L 20 12" stroke="#8B4513" strokeWidth="2" fill="none"/>
            <ellipse cx="15" cy="32" rx="6" ry="8" fill="#8B4513"/>
            <line x1="20" y1="35" x2="25" y2="38" stroke="#8B4513" strokeWidth="2"/>
            <line x1="10" y1="35" x2="5" y2="38" stroke="#8B4513" strokeWidth="2"/>
          </g>

          {/* Reindeer 2 */}
          <g transform="translate(25, 15)">
            <ellipse cx="15" cy="25" rx="8" ry="6" fill="#A0522D"/>
            <circle cx="13" cy="23" r="1.5" fill="#000"/>
            <circle cx="14" cy="20" r="2" fill="#ff0000"/>
            <path d="M 12 18 L 10 12 M 18 18 L 20 12" stroke="#A0522D" strokeWidth="2" fill="none"/>
            <ellipse cx="15" cy="32" rx="6" ry="8" fill="#A0522D"/>
            <line x1="20" y1="35" x2="25" y2="38" stroke="#A0522D" strokeWidth="2"/>
            <line x1="10" y1="35" x2="5" y2="38" stroke="#A0522D" strokeWidth="2"/>
          </g>

          {/* Reindeer 3 */}
          <g transform="translate(50, 25)">
            <ellipse cx="15" cy="25" rx="8" ry="6" fill="#8B4513"/>
            <circle cx="13" cy="23" r="1.5" fill="#000"/>
            <path d="M 12 18 L 10 12 M 18 18 L 20 12" stroke="#8B4513" strokeWidth="2" fill="none"/>
            <ellipse cx="15" cy="32" rx="6" ry="8" fill="#8B4513"/>
            <line x1="20" y1="35" x2="25" y2="38" stroke="#8B4513" strokeWidth="2"/>
            <line x1="10" y1="35" x2="5" y2="38" stroke="#8B4513" strokeWidth="2"/>
          </g>

          {/* Sleigh */}
          <g transform="translate(85, 30)">
            <path d="M 10 15 Q 5 15 5 20 L 5 35 L 60 35 L 60 20 Q 60 15 55 15 Z" fill="#8B0000" stroke="#600000" strokeWidth="2"/>
            <path d="M 5 35 Q 0 40 5 45 L 60 45 Q 65 40 60 35" fill="#600000"/>
            <rect x="15" y="10" width="35" height="15" fill="#FFD700" opacity="0.3"/>
          </g>

          {/* Santa */}
          <g transform="translate(105, 25)">
            <circle cx="20" cy="20" r="8" fill="#ffd4a3"/>
            <circle cx="18" cy="18" r="1" fill="#000"/>
            <circle cx="22" cy="18" r="1" fill="#000"/>
            <path d="M 18 22 Q 20 24 22 22" stroke="#000" strokeWidth="1" fill="none"/>
            <ellipse cx="20" cy="10" rx="9" ry="6" fill="#ff0000"/>
            <circle cx="20" cy="6" r="3" fill="#fff"/>
            <ellipse cx="20" cy="32" rx="10" ry="12" fill="#ff0000"/>
            <rect x="15" y="28" width="10" height="3" fill="#000"/>
          </g>

          {/* Gift bags */}
          <g transform="translate(95, 38)">
            <rect x="0" y="0" width="8" height="8" fill="#ff6b6b"/>
            <rect x="10" y="0" width="8" height="8" fill="#4ecdc4"/>
            <rect x="20" y="0" width="8" height="8" fill="#ffd93d"/>
            <line x1="4" y1="0" x2="4" y2="8" stroke="#fff" strokeWidth="1"/>
            <line x1="14" y1="0" x2="14" y2="8" stroke="#fff" strokeWidth="1"/>
            <line x1="24" y1="0" x2="24" y2="8" stroke="#fff" strokeWidth="1"/>
          </g>
        </svg>
      </div>

      {/* Second Sleigh */}
      <div className={styles.sleighContainer2}>
        <svg className={styles.sleigh2} viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(0, 20)">
            <ellipse cx="15" cy="25" rx="8" ry="6" fill="#8B4513"/>
            <circle cx="13" cy="23" r="1.5" fill="#000"/>
            <path d="M 12 18 L 10 12 M 18 18 L 20 12" stroke="#8B4513" strokeWidth="2" fill="none"/>
            <ellipse cx="15" cy="32" rx="6" ry="8" fill="#8B4513"/>
            <line x1="20" y1="35" x2="25" y2="38" stroke="#8B4513" strokeWidth="2"/>
            <line x1="10" y1="35" x2="5" y2="38" stroke="#8B4513" strokeWidth="2"/>
          </g>
          <g transform="translate(25, 15)">
            <ellipse cx="15" cy="25" rx="8" ry="6" fill="#A0522D"/>
            <circle cx="13" cy="23" r="1.5" fill="#000"/>
            <path d="M 12 18 L 10 12 M 18 18 L 20 12" stroke="#A0522D" strokeWidth="2" fill="none"/>
            <ellipse cx="15" cy="32" rx="6" ry="8" fill="#A0522D"/>
            <line x1="20" y1="35" x2="25" y2="38" stroke="#A0522D" strokeWidth="2"/>
            <line x1="10" y1="35" x2="5" y2="38" stroke="#A0522D" strokeWidth="2"/>
          </g>
          <g transform="translate(85, 30)">
            <path d="M 10 15 Q 5 15 5 20 L 5 35 L 60 35 L 60 20 Q 60 15 55 15 Z" fill="#8B0000" stroke="#600000" strokeWidth="2"/>
            <path d="M 5 35 Q 0 40 5 45 L 60 45 Q 65 40 60 35" fill="#600000"/>
          </g>
          <g transform="translate(105, 25)">
            <circle cx="20" cy="20" r="8" fill="#ffd4a3"/>
            <ellipse cx="20" cy="10" rx="9" ry="6" fill="#ff0000"/>
            <circle cx="20" cy="6" r="3" fill="#fff"/>
            <ellipse cx="20" cy="32" rx="10" ry="12" fill="#ff0000"/>
          </g>
        </svg>
      </div>

      {/* Pine Trees */}
      <div className={styles.trees}>
        <div className={styles.tree} style={{ left: '10%' }}>
          <div className={styles.treeTop}></div>
          <div className={styles.treeTrunk}></div>
        </div>
        <div className={styles.tree} style={{ left: '25%', height: '180px' }}>
          <div className={styles.treeTop}></div>
          <div className={styles.treeTrunk}></div>
        </div>
        <div className={styles.tree} style={{ left: '75%', height: '200px' }}>
          <div className={styles.treeTop}></div>
          <div className={styles.treeTrunk}></div>
        </div>
        <div className={styles.tree} style={{ left: '88%', height: '160px' }}>
          <div className={styles.treeTop}></div>
          <div className={styles.treeTrunk}></div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <h1 className={styles.title}>Visit Santa's Workshop!</h1>
        <p className={styles.subtitle}>🎄 Last-Minute Magical Adventure to the North Pole 🎄</p>

        <div className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.emoji}>🎅</span>
            <h3>Meet Santa Claus</h3>
            <p>Get a personal tour of Santa's workshop and see where all the magic happens!</p>
          </div>

          <div className={styles.feature}>
            <span className={styles.emoji}>🦌</span>
            <h3>Ride with Reindeer</h3>
            <p>Take a magical sleigh ride with Rudolph and his friends across the snowy North Pole!</p>
          </div>

          <div className={styles.feature}>
            <span className={styles.emoji}>🎁</span>
            <h3>Build Your Own Toy</h3>
            <p>Work alongside Santa's elves to create your very own special toy to take home!</p>
          </div>
        </div>

        <div className={styles.ctaSection}>
          <h2>Don't Miss Out on This Winter Wonder!</h2>
          <p className={styles.urgency}>⏰ Only a few spots left for this holiday season!</p>
          <button className={styles.ctaButton}>Book Your Adventure Now!</button>
          <p className={styles.price}>Starting at $499 per child • All-inclusive package</p>
        </div>

        <div className={styles.info}>
          <div className={styles.infoBox}>
            <h3>What's Included</h3>
            <ul>
              <li>✈️ Round-trip magical flight to the North Pole</li>
              <li>🏠 Visit Santa's cozy quarters & workshop</li>
              <li>🍪 Hot cocoa and fresh-baked cookies</li>
              <li>📸 Professional photos with Santa</li>
              <li>🎁 Personalized gift from Santa's workshop</li>
              <li>⭐ Certificate of North Pole Visitor</li>
            </ul>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <p>🎄 Make this Christmas unforgettable! 🎄</p>
      </footer>
    </main>
  );
}
