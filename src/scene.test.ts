import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CYLINDER_COLOR, CYLINDER_HEIGHT, FLOOR_COLOR, createScene } from './scene';

/**
 * 物体のワールド座標での外接箱を求める。
 *
 * @param object - 外接箱を求める物体
 * @returns ワールド座標での外接箱
 */
const worldBox = (object: THREE.Object3D) => {
  object.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(object);
};

describe('🎬 createScene', () => {
  describe('🧩 シーンの中身', () => {
    it('🗂️ 光源 2 つ・床 1 枚・円柱 2 本の、ちょうど 5 つが入っている', () => {
      const { scene, ambientLight, directionalLight, plane, cylinders } = createScene(1);
      expect(scene.children).toHaveLength(5);
      expect(scene.children).toEqual(expect.arrayContaining([ambientLight, directionalLight, plane, ...cylinders]));
    });

    it('🆕 呼ぶたびに別のシーンを作る', () => {
      expect(createScene(1).scene).not.toBe(createScene(1).scene);
    });
  });

  describe('💡 光源', () => {
    it('🌫️ 環境光は暗めの灰色', () => {
      const { ambientLight } = createScene(1);
      expect(ambientLight.color.getHex()).toBe(0x404040);
    });

    it('☀️ 平行光源は白で、手前の上から照らして影を落とす', () => {
      const { directionalLight } = createScene(1);
      expect(directionalLight.color.getHex()).toBe(0xffffff);
      expect(directionalLight.intensity).toBe(1);
      expect(directionalLight.position.toArray()).toEqual([0, 5, 10]);
      expect(directionalLight.castShadow).toBe(true);
    });
  });

  describe('🟩 床', () => {
    it('🎨 緑色で、影を受ける', () => {
      const { plane } = createScene(1);
      expect(plane.material.color.getHex()).toBe(FLOOR_COLOR);
      expect(plane.receiveShadow).toBe(true);
    });

    it('📐 横 5・奥行き 8 の大きさで、水平に寝かせてある', () => {
      const box = worldBox(createScene(1).plane);
      expect(box.max.x - box.min.x).toBeCloseTo(5);
      expect(box.max.z - box.min.z).toBeCloseTo(8);
      expect(box.min.y).toBeCloseTo(0);
      expect(box.max.y).toBeCloseTo(0);
    });

    it('↕️ 奥行きは z = -6 から 2 まで', () => {
      const box = worldBox(createScene(1).plane);
      expect(box.min.z).toBeCloseTo(-6);
      expect(box.max.z).toBeCloseTo(2);
    });
  });

  describe('🏛️ 円柱', () => {
    it('🎨 2 本とも白っぽい色で、影を落とす', () => {
      for (const cylinder of createScene(1).cylinders) {
        expect(cylinder.material.color.getHex()).toBe(CYLINDER_COLOR);
        expect(cylinder.castShadow).toBe(true);
      }
    });

    it('📏 半径 0.1・高さ 2 の同じ形', () => {
      const [left, right] = createScene(1).cylinders;
      expect(left.geometry.parameters).toMatchObject({ radiusTop: 0.1, radiusBottom: 0.1, height: CYLINDER_HEIGHT });
      expect(right.geometry.parameters).toEqual(left.geometry.parameters);
    });

    it('🦶 底がちょうど床に接している', () => {
      for (const cylinder of createScene(1).cylinders) {
        expect(worldBox(cylinder).min.y).toBeCloseTo(0);
        expect(worldBox(cylinder).max.y).toBeCloseTo(CYLINDER_HEIGHT);
      }
    });

    it('🟰 x = 1 と x = -1 に、間隔 2 で平行に立っている', () => {
      const [first, second] = createScene(1).cylinders;
      expect(first.position.toArray()).toEqual([1, 1, 0]);
      expect(second.position.toArray()).toEqual([-1, 1, 0]);
      expect(first.quaternion.equals(second.quaternion)).toBe(true);
      expect(first.position.distanceTo(second.position)).toBe(2);
    });

    it('🗺️ 2 本とも床の上に収まっている', () => {
      const { plane, cylinders } = createScene(1);
      const floor = worldBox(plane);
      for (const cylinder of cylinders) {
        const box = worldBox(cylinder);
        expect(box.min.x).toBeGreaterThanOrEqual(floor.min.x);
        expect(box.max.x).toBeLessThanOrEqual(floor.max.x);
        expect(box.min.z).toBeGreaterThanOrEqual(floor.min.z);
        expect(box.max.z).toBeLessThanOrEqual(floor.max.z);
      }
    });
  });

  describe('🎥 カメラ', () => {
    it('📷 視野角 75 度・描画範囲 0.1〜1000 の透視カメラ', () => {
      const { camera } = createScene(1);
      expect(camera.fov).toBe(75);
      expect(camera.near).toBe(0.1);
      expect(camera.far).toBe(1000);
    });

    it.each([16 / 9, 4 / 3, 1, 9 / 16])('🖥️ 縦横比 %f をそのまま使う', (aspect) => {
      expect(createScene(aspect).camera.aspect).toBe(aspect);
    });

    it('📍 原点の手前、高さ 3・奥行き 5 の位置に置かれている', () => {
      expect(createScene(1).camera.position.toArray()).toEqual([0, 3, 5]);
    });

    it('👀 2 本の円柱がどちらも画面の中に映る', () => {
      const { camera, cylinders } = createScene(16 / 9);
      camera.updateMatrixWorld(true);
      for (const cylinder of cylinders) {
        const ndc = cylinder.position.clone().project(camera);
        expect(Math.abs(ndc.x)).toBeLessThan(1);
        expect(Math.abs(ndc.y)).toBeLessThan(1);
        expect(ndc.z).toBeLessThan(1);
      }
    });
  });
});
