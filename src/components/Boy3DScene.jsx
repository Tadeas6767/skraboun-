import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Boy3DScene({
  onScratch,
  clickSpeed,
  cursorCount,
  equippedCursor,
  frenzyActive,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    scratchImpulse: 0,
    clickSpeed: 0,
    scratchPhase: 0,
    particles: [],
  });

  useEffect(() => {
    stateRef.current.clickSpeed = clickSpeed;
  }, [clickSpeed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.15);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 0.65);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    // Boy Group
    const boyGroup = new THREE.Group();
    scene.add(boyGroup);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf7cbb2,
      roughness: 0.65,
      metalness: 0.05,
    });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.7,
      transparent: true,
      opacity: 0.18,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x111318, // Black hair
      roughness: 0.55,
      metalness: 0.1,
    });
    const hoodieMat = new THREE.MeshStandardMaterial({
      color: 0x4338ca,
      roughness: 0.75,
    });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

    // Shoulders / Hoodie
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.05, 1.3, 24),
      hoodieMat
    );
    torso.position.set(0, -1.35, 0);
    boyGroup.add(torso);

    // Neck
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.3, 0.45, 16),
      skinMat
    );
    neck.position.set(0, -0.65, 0);
    boyGroup.add(neck);

    // Head Group (bobs when scratched)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.15, 0);
    boyGroup.add(headGroup);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 32), skinMat);
    head.scale.set(0.96, 1.04, 0.94);
    headGroup.add(head);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const leftEar = new THREE.Mesh(earGeo, skinMat);
    leftEar.position.set(-0.92, -0.02, -0.05);
    leftEar.scale.set(0.55, 0.9, 0.6);
    headGroup.add(leftEar);

    const rightEar = new THREE.Mesh(earGeo, skinMat);
    rightEar.position.set(0.92, -0.02, -0.05);
    rightEar.scale.set(0.55, 0.9, 0.6);
    headGroup.add(rightEar);

    // Cheek Blush (left & right)
    const blushGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const leftBlush = new THREE.Mesh(blushGeo, blushMat);
    leftBlush.position.set(-0.5, -0.18, 0.76);
    leftBlush.scale.set(1.1, 0.7, 0.3);
    headGroup.add(leftBlush);

    const rightBlush = new THREE.Mesh(blushGeo, blushMat);
    rightBlush.position.set(0.5, -0.18, 0.76);
    rightBlush.scale.set(1.1, 0.7, 0.3);
    headGroup.add(rightBlush);

    // Eyes
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.33, 0.1, 0.82);
    headGroup.add(leftEyeGroup);

    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.33, 0.1, 0.82);
    headGroup.add(rightEyeGroup);

    const eyeWhiteGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const pupilGeo = new THREE.SphereGeometry(0.09, 16, 16);

    const leftWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    leftWhite.scale.set(1, 1.15, 0.5);
    leftEyeGroup.add(leftWhite);

    const leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    leftPupil.position.set(0.02, 0, 0.06);
    leftEyeGroup.add(leftPupil);

    const rightWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    rightWhite.scale.set(1, 1.15, 0.5);
    rightEyeGroup.add(rightWhite);

    const rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    rightPupil.position.set(0.02, 0, 0.06);
    rightEyeGroup.add(rightPupil);

    // Eyebrows
    const browGeo = new THREE.BoxGeometry(0.28, 0.055, 0.06);
    const leftBrow = new THREE.Mesh(browGeo, hairMat);
    leftBrow.position.set(-0.33, 0.34, 0.84);
    leftBrow.rotation.z = 0.08;
    headGroup.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeo, hairMat);
    rightBrow.position.set(0.33, 0.34, 0.84);
    rightBrow.rotation.z = -0.08;
    headGroup.add(rightBrow);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), skinMat);
    nose.position.set(0, -0.05, 0.92);
    nose.scale.set(0.9, 0.8, 1.1);
    headGroup.add(nose);

    // Mouth (cute smile)
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.032, 10, 20, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 })
    );
    mouth.position.set(0, -0.3, 0.84);
    mouth.rotation.z = Math.PI;
    headGroup.add(mouth);

    // Black Hair (Top cap + messy/cool tufts)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.99, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.position.set(0, 0.06, -0.04);
    hairCap.rotation.x = -0.18;
    headGroup.add(hairCap);

    // Back hair
    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.98, 24, 24),
      hairMat
    );
    backHair.position.set(0, 0.08, -0.14);
    backHair.scale.set(0.96, 1.0, 0.9);
    headGroup.add(backHair);

    // Forehead hair tufts (bangs)
    const tuftPositions = [
      [-0.45, 0.68, 0.65, 0.35],
      [-0.15, 0.74, 0.72, 0.15],
      [0.18, 0.73, 0.72, -0.15],
      [0.48, 0.66, 0.64, -0.35],
      [0.0, 0.88, 0.4, 0.05],
    ];
    tuftPositions.forEach(([x, y, z, rz]) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 12), hairMat);
      tuft.position.set(x, y, z);
      tuft.rotation.x = 0.85;
      tuft.rotation.z = rz;
      headGroup.add(tuft);
    });

    // Scratching Arm & Hand Group (Right side of boy, scratches his cheek!)
    const armGroup = new THREE.Group();
    armGroup.position.set(0.95, -0.75, 0.35);
    boyGroup.add(armGroup);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.15, 0.95, 16),
      hoodieMat
    );
    forearm.position.set(-0.15, 0.38, 0.15);
    forearm.rotation.z = 0.45;
    forearm.rotation.x = -0.3;
    armGroup.add(forearm);

    const handGroup = new THREE.Group();
    handGroup.position.set(-0.38, 0.82, 0.32);
    armGroup.add(handGroup);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), skinMat);
    palm.scale.set(1.0, 1.1, 0.65);
    handGroup.add(palm);

    // 4 cute fingers
    [-0.09, -0.03, 0.03, 0.09].forEach((fx, idx) => {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.032, 0.14, 6, 8),
        skinMat
      );
      finger.position.set(fx, 0.14 - Math.abs(idx - 1.5) * 0.015, 0.03);
      finger.rotation.x = -0.35;
      handGroup.add(finger);
    });

    // Particle burst pool for scratch sparks
    const particleGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    const spawnParticles = () => {
      for (let i = 0; i < 4; i++) {
        const p = new THREE.Mesh(particleGeo, particleMat);
        p.position.set(
          0.45 + (Math.random() - 0.5) * 0.3,
          0.05 + (Math.random() - 0.5) * 0.3,
          0.95
        );
        p.userData = {
          vx: (Math.random() - 0.3) * 0.06,
          vy: Math.random() * 0.06 + 0.02,
          vz: Math.random() * 0.05 + 0.02,
          life: 1.0,
        };
        scene.add(p);
        stateRef.current.particles.push(p);
      }
    };

    // Expose trigger on container
    container.__triggerScratch = () => {
      stateRef.current.scratchImpulse = Math.min(stateRef.current.scratchImpulse + 0.85, 2.5);
      spawnParticles();
    };

    // Animation loop
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      const st = stateRef.current;
      st.scratchImpulse = Math.max(0, st.scratchImpulse - dt * 2.8);

      // Speed factor combines clickSpeed and recent impulse
      const speed = Math.min(st.clickSpeed * 0.9 + st.scratchImpulse * 3.5, 22);
      st.scratchPhase += dt * (3.5 + speed * 2.2);

      // Idle breathing
      boyGroup.position.y = Math.sin(t * 2) * 0.03;

      // Scratching hand animation
      const scratchAmt = Math.min(1, st.scratchImpulse + st.clickSpeed * 0.12);
      const wave = Math.sin(st.scratchPhase);
      armGroup.position.x = 0.95 - scratchAmt * 0.18 + wave * 0.09 * scratchAmt;
      armGroup.position.y = -0.75 + scratchAmt * 0.12 + Math.cos(st.scratchPhase * 1.2) * 0.11 * scratchAmt;
      armGroup.rotation.z = scratchAmt * 0.15 + wave * 0.14 * scratchAmt;

      // Head reacts to scratching speed
      headGroup.rotation.z = -0.04 * scratchAmt + wave * 0.04 * scratchAmt;
      headGroup.rotation.y = Math.sin(t * 0.8) * 0.06 - scratchAmt * 0.08;

      // Eyes squint happily when scratched fast
      const squint = Math.max(0.25, 1.15 - Math.min(speed / 18, 0.85));
      leftWhite.scale.y = squint;
      rightWhite.scale.y = squint;

      // Cheek blush intensifies with speed
      blushMat.opacity = 0.15 + Math.min(speed / 15, 0.55);

      // Update particles
      for (let i = stateRef.current.particles.length - 1; i >= 0; i--) {
        const p = stateRef.current.particles[i];
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.0025;
        p.userData.life -= dt * 2.4;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        if (p.userData.life <= 0) {
          scene.remove(p);
          stateRef.current.particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const handleClick = (e) => {
    if (mountRef.current && mountRef.current.__triggerScratch) {
      mountRef.current.__triggerScratch();
    }
    onScratch(e);
  };

  // Orbiting cursors (up to 20 visible)
  const visibleCursors = Math.min(cursorCount, 20);
  const orbiting = Array.from({ length: visibleCursors }, (_, i) => {
    const angle = (i / Math.max(visibleCursors, 1)) * 360;
    return { id: i, angle };
  });

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'relative',
        width: '100%',
        height: '380px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      title="Klikni pro škrábání!"
    >
      {/* Frenzy glow */}
      {frenzyActive && (
        <div
          style={{
            position: 'absolute',
            inset: '10%',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(250,204,21,0.28) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Orbiting purchased cursors */}
      <div
        style={{
          position: 'absolute',
          width: '320px',
          height: '320px',
          pointerEvents: 'none',
          animation: 'spinSlow 18s linear infinite',
        }}
      >
        {orbiting.map((c) => (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `rotate(${c.angle}deg) translate(152px) rotate(-${c.angle}deg)`,
              fontSize: '1.35rem',
              filter: `drop-shadow(0 0 6px ${equippedCursor?.color || '#fde047'})`,
            }}
          >
            {equippedCursor?.icon || '👆'}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Three.js Canvas Mount */}
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}
