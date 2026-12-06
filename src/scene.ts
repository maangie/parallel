import * as THREE from 'three';

/** 背景(空)の色 */
export const SKY_COLOR = 0x87ceeb;

/** 床の色 */
export const FLOOR_COLOR = 0x00ff00;

/** 円柱の色 */
export const CYLINDER_COLOR = 0xf0f0f0;

/** 円柱の高さ */
export const CYLINDER_HEIGHT = 2;

/**
 * createScene が返す、シーンとその中身。
 */
export type ParallelScene = {
  /** すべての物体と光源を収めたシーン */
  scene: THREE.Scene;
  /** シーンを映すカメラ */
  camera: THREE.PerspectiveCamera;
  /** 環境光 */
  ambientLight: THREE.AmbientLight;
  /** 影を落とす平行光源 */
  directionalLight: THREE.DirectionalLight;
  /** 緑の床 */
  plane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhongMaterial>;
  /** 平行に立つ 2 本の円柱 */
  cylinders: [
    THREE.Mesh<THREE.CylinderGeometry, THREE.MeshLambertMaterial>,
    THREE.Mesh<THREE.CylinderGeometry, THREE.MeshLambertMaterial>,
  ];
};

/**
 * 床と 2 本の円柱、光源、カメラからなるシーンを組み立てる。
 * WebGL を使わないので、ブラウザの外でも呼べる。
 *
 * @param aspect - カメラの縦横比(幅 / 高さ)
 * @returns 組み立てたシーンとその中身
 */
export const createScene = (aspect: number): ParallelScene => {
  const scene = new THREE.Scene();

  const ambientLight = new THREE.AmbientLight(0x404040);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
  directionalLight.position.set(0, 5, 10);
  directionalLight.castShadow = true;
  scene.add(directionalLight);

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(5, 8), new THREE.MeshPhongMaterial({ color: FLOOR_COLOR }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.z = -2;
  plane.receiveShadow = true;
  scene.add(plane);

  const cylinderGeometry = new THREE.CylinderGeometry(0.1, 0.1, CYLINDER_HEIGHT, 32);
  const cylinderMaterial = new THREE.MeshLambertMaterial({ color: CYLINDER_COLOR });

  /**
   * 円柱を 1 本作り、底が床に接するように x の位置へ立ててシーンに加える。
   *
   * @param x - 円柱を立てる x 座標
   * @returns 作った円柱
   */
  const addCylinder = (x: number) => {
    const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
    cylinder.position.set(x, CYLINDER_HEIGHT / 2, 0);
    cylinder.castShadow = true;
    scene.add(cylinder);
    return cylinder;
  };
  const cylinders: ParallelScene['cylinders'] = [addCylinder(1), addCylinder(-1)];

  const camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
  // 位置を決めてから原点に向ける(OrbitControls が読み込まれたあとの向きと同じになる)
  camera.position.set(0, 3, 5);
  camera.lookAt(new THREE.Vector3(0, 0, 0));

  return { scene, camera, ambientLight, directionalLight, plane, cylinders };
};
