/**
 * Narzędzia eksportu modelu 3D, zrzutu ekranu oraz raportu adnotacji z trybu przeglądarki 3D
 */
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { AnnotationComment, DrawingStroke, ModelItem } from '../types';

export type ExportFormat = 'glb' | 'stl' | 'obj' | 'png' | 'json';

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_ąćęłńóśźż]/gi, '');
  return cleaned || 'model-3d';
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportModelAsGLB(scene: THREE.Object3D, modelName: string): Promise<void> {
  const exporter = new GLTFExporter();
  const base = sanitizeFileName(modelName);

  return new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => {
        if (result instanceof ArrayBuffer) {
          triggerDownload(
            new Blob([result], { type: 'model/gltf-binary' }),
            `${base}.glb`
          );
        } else {
          const json = JSON.stringify(result, null, 2);
          triggerDownload(
            new Blob([json], { type: 'application/json' }),
            `${base}.gltf`
          );
        }
        resolve();
      },
      (err) => reject(err),
      { binary: true }
    );
  });
}

export function exportModelAsSTL(scene: THREE.Object3D, modelName: string): void {
  const exporter = new STLExporter();
  const base = sanitizeFileName(modelName);
  const result = exporter.parse(scene, { binary: true });

  if (result instanceof DataView) {
    const bytes = new Uint8Array(result.buffer, result.byteOffset, result.byteLength);
    triggerDownload(
      new Blob([bytes], { type: 'application/octet-stream' }),
      `${base}.stl`
    );
  } else {
    triggerDownload(new Blob([result], { type: 'text/plain' }), `${base}.stl`);
  }
}

export function exportModelAsOBJ(scene: THREE.Object3D, modelName: string): void {
  const exporter = new OBJExporter();
  const base = sanitizeFileName(modelName);
  const objText = exporter.parse(scene);
  triggerDownload(new Blob([objText], { type: 'text/plain;charset=utf-8' }), `${base}.obj`);
}

export function exportViewportScreenshot(
  canvas: HTMLCanvasElement | null,
  modelName: string
): boolean {
  if (!canvas) return false;
  const base = sanitizeFileName(modelName);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${base}-widok.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function exportAnnotationsReport(
  model: ModelItem,
  comments: AnnotationComment[],
  strokes: DrawingStroke[]
): void {
  const base = sanitizeFileName(model.name);
  const payload = {
    exportedAt: new Date().toISOString(),
    model: {
      id: model.id,
      name: model.name,
      format: model.format,
      category: model.category ?? null,
      description: model.description,
    },
    comments,
    spatialStrokes3D: strokes,
  };

  triggerDownload(
    new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    }),
    `${base}-adnotacje.json`
  );
}
