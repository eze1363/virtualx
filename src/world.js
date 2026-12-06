import * as THREE from 'three';

export function buildWorld(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x4a7c3c })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 200),
    new THREE.MeshStandardMaterial({ color: 0x333333 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.01;
  scene.add(road);

  const buildingPositions = [
    [-20, -20], [20, -20], [-20, 20], [20, 20],
    [-30, 0], [30, 0], [0, -40], [0, 40]
  ];
  const colors = [0xc9a876, 0xb0b0b0, 0x8a9bb5, 0xd9c7a3];

  buildingPositions.forEach((pos, i) => {
    const h = 8 + (i % 4) * 3;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(8, h, 8),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length] })
    );
    mesh.position.set(pos[0], h / 2, pos[1]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  });

  for (let i = 0; i < 20; i++) {
    const x = ((i * 37) % 160) - 80;
    const z = ((i * 53) % 160) - 80;
    if (Math.abs(x) < 8) continue;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 2),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21 })
    );
    trunk.position.set(x, 1, z);
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(2, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x2d5a27 })
    );
    leaves.position.set(x, 4, z);
    scene.add(trunk, leaves);
  }
}
