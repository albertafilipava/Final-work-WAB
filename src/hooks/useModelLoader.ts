/**
 * Hook do asynchronicznego ładowania modeli 3D w formatach GLB/GLTF, OBJ, STL i 3MF.
 * Automatycznie wylicza statystyki i normalizuje rozmiar oraz środek modelu do sceny studyjnej.
 */
import { useEffect, useState, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { ThreeMFLoader } from 'three/examples/jsm/loaders/3MFLoader.js';
import { ModelItem, ModelStats } from '../types';

interface LoadResult {
  scene: THREE.Object3D | null;
  stats: ModelStats | null;
  loading: boolean;
  progress: number;
  error: string | null;
}

export function useModelLoader(model: ModelItem | null): LoadResult {
  const [scene, setScene] = useState<THREE.Object3D | null>(null);
  const [stats, setStats] = useState<ModelStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const activeLoadIdRef = useRef<number>(0);

  useEffect(() => {
    if (!model) {
      setScene(null);
      setStats(null);
      setLoading(false);
      setProgress(0);
      setError(null);
      return;
    }

    const loadId = ++activeLoadIdRef.current;
    setLoading(true);
    setProgress(10);
    setError(null);

    const onProgress = (event: ProgressEvent) => {
      if (activeLoadIdRef.current !== loadId) return;
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(95, Math.round((event.loaded / event.total) * 100));
        setProgress(percent);
      } else {
        setProgress((prev) => Math.min(prev + 15, 85));
      }
    };

    const processObject = (loadedObject: THREE.Object3D) => {
      if (activeLoadIdRef.current !== loadId) return;

      let vertexCount = 0;
      let triangleCount = 0;

      loadedObject.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          const geometry = mesh.geometry;
          if (geometry) {
            if (!geometry.attributes.normal) {
              geometry.computeVertexNormals();
            }

            if (geometry.attributes.position) {
              vertexCount += geometry.attributes.position.count;
            }

            if (geometry.index) {
              triangleCount += geometry.index.count / 3;
            } else if (geometry.attributes.position) {
              triangleCount += geometry.attributes.position.count / 3;
            }
          }

          if (!mesh.material) {
            mesh.material = new THREE.MeshStandardMaterial({
              color: 0x525866,
              roughness: 0.38,
              metalness: 0.32,
            });
          }
        }
      });

      // 1. Oryginalne wymiary przed normalizacją skali (np. dla plików CAD w mm)
      loadedObject.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(loadedObject);
      const rawSize = new THREE.Vector3();
      rawBox.getSize(rawSize);

      // 2. Normalizacja skali i pozycji (największy wymiar = 2.0 jednostki, spód na y = 0)
      const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
      const scaleFactor = maxDim > 0.0001 ? 2.0 / maxDim : 1;

      const wrapper = new THREE.Group();
      loadedObject.scale.multiplyScalar(scaleFactor);
      loadedObject.updateMatrixWorld(true);

      const scaledBox = new THREE.Box3().setFromObject(loadedObject);
      const scaledCenter = new THREE.Vector3();
      const scaledSize = new THREE.Vector3();
      scaledBox.getCenter(scaledCenter);
      scaledBox.getSize(scaledSize);

      loadedObject.position.x -= scaledCenter.x;
      loadedObject.position.z -= scaledCenter.z;
      loadedObject.position.y -= scaledBox.min.y;

      wrapper.add(loadedObject);
      wrapper.userData.centerY = Number((scaledSize.y / 2).toFixed(3));
      wrapper.userData.radius = Number((Math.max(scaledSize.x, scaledSize.y, scaledSize.z) / 2).toFixed(3));

      setStats({
        vertices: vertexCount,
        triangles: Math.round(triangleCount),
        dimensions: {
          x: Number(rawSize.x.toFixed(2)),
          y: Number(rawSize.y.toFixed(2)),
          z: Number(rawSize.z.toFixed(2)),
        },
      });

      setScene(wrapper);
      setProgress(100);
      setLoading(false);
    };

    const handleError = (err: any) => {
      if (activeLoadIdRef.current !== loadId) return;
      console.error('Błąd ładowania modelu:', err);
      let message = 'Nie udało się wczytać wybranego pliku modelu.';
      if (err?.message) {
        if (err.message.includes('404')) {
          message = 'Plik modelu nie został znaleziony (błąd 404). Sprawdź ścieżkę pliku.';
        } else if (err.message.includes('format') || err.message.includes('JSON')) {
          message = 'Nieobsługiwany lub uszkodzony format pliku 3D.';
        }
      }
      setError(message);
      setLoading(false);
      setScene(null);
    };

    try {
      const url = model.file;
      const format = model.format;

      if (format === 'glb' || format === 'gltf') {
        const loader = new GLTFLoader();
        loader.load(url, (gltf) => processObject(gltf.scene), onProgress, handleError);
      } else if (format === 'obj') {
        const loader = new OBJLoader();
        loader.load(
          url,
          (obj) => {
            obj.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                if (!mesh.material || (Array.isArray(mesh.material) && mesh.material.length === 0)) {
                  mesh.material = new THREE.MeshStandardMaterial({
                    color: 0x64748b,
                    roughness: 0.4,
                    metalness: 0.2,
                  });
                }
              }
            });
            processObject(obj);
          },
          onProgress,
          handleError
        );
      } else if (format === 'stl') {
        const loader = new STLLoader();
        loader.load(
          url,
          (geometry) => {
            // Jeśli plik STL ma osie Z-up (częste w CAD), nie przekręcamy na siłę, tylko liczymy normalne
            geometry.computeVertexNormals();
            const material = new THREE.MeshStandardMaterial({
              color: 0x4b5563,
              roughness: 0.36,
              metalness: 0.35,
            });
            const mesh = new THREE.Mesh(geometry, material);
            const group = new THREE.Group();
            group.add(mesh);
            processObject(group);
          },
          onProgress,
          handleError
        );
      } else if (format === '3mf') {
        const loader = new ThreeMFLoader();
        loader.load(url, (object) => processObject(object), onProgress, handleError);
      } else {
        handleError(new Error('Nieznany format pliku'));
      }
    } catch (e) {
      handleError(e);
    }
  }, [model]);

  return { scene, stats, loading, progress, error };
}
