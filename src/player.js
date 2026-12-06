import * as THREE from 'three';

export class Player {
  constructor(scene) {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 1.2, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0xffcc99 })
    );
    body.position.y = 1;
    body.castShadow = true;
    this.mesh = body;
    scene.add(body);
    this.speed = 5;
  }

  update(delta, joystick, cameraAngle) {
    if (Math.abs(joystick.deltaX) < 0.05 && Math.abs(joystick.deltaY) < 0.05) return;

    const forward = new THREE.Vector3(-Math.sin(cameraAngle), 0, -Math.cos(cameraAngle));
    const right = new THREE.Vector3(Math.cos(cameraAngle), 0, -Math.sin(cameraAngle));

    const move = new THREE.Vector3();
    move.addScaledVector(forward, -joystick.deltaY);
    move.addScaledVector(right, joystick.deltaX);

    if (move.lengthSq() > 0) {
      move.normalize();
      this.mesh.position.addScaledVector(move, this.speed * delta);
      this.mesh.rotation.y = Math.atan2(move.x, move.z);
    }
  }
}
