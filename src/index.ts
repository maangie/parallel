import * as THREE from 'three';
import { SKY_COLOR, createScene } from './scene';

const { scene, camera } = createScene(window.innerWidth / window.innerHeight);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(SKY_COLOR);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

import('three/examples/jsm/controls/OrbitControls.js').then(({ OrbitControls }) => {
  new OrbitControls(camera, renderer.domElement);
});

/**
 * 毎フレーム、シーンを描き直す。
 */
const animate = () => {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
};

animate();
