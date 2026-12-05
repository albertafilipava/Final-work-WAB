/**
 * Domyślna lista przykładowych modeli 3D i funkcje ładowania z models.json
 */
import { ModelItem } from '../types';

export const INITIAL_SAMPLE_MODELS: ModelItem[] = [
  {
    id: 'chair',
    name: 'Krzesło Scandic',
    file: '/models/chair.glb',
    category: 'Meble',
    description: 'Nowoczesne ergonomiczne krzesło tapicerowane z nogami z litego drewna w stylu skandynawskim.',
    format: 'glb',
  },
  {
    id: 'lamp',
    name: 'Lampa biurkowa Arc',
    file: '/models/lamp.glb',
    category: 'Oświetlenie',
    description: 'Minimalistyczna lampa biurkowa z mosiężnymi przegubami, kloszem stożkowym i ciepłym oświetleniem LED.',
    format: 'glb',
  },
  {
    id: 'example',
    name: 'Example STL',
    file: '/models/example.stl',
    category: 'Inżynieria',
    description: 'Przykładowy model 3D',
    format: 'stl',
  },
  {
    id: 'pavilion',
    name: 'Pawilon architektoniczny',
    file: '/models/pavilion.glb',
    category: 'Architektura',
    description: 'Koncepcyjny pawilon wystawowy ze smukłymi filarami stalowymi, kamienną podstawą i szklaną elewacją.',
    format: 'glb',
  },
  {
    id: 'headphones',
    name: 'Słuchawki bezprzewodowe',
    file: '/models/headphones.glb',
    category: 'Elektronika',
    description: 'Profesjonalne słuchawki wokółuszne z anodowanego aluminium ze skórzanymi nausznikami wygłuszającymi.',
    format: 'glb',
  },
  {
    id: 'vase',
    name: 'Wazon fasetowy',
    file: '/models/vase.glb',
    category: 'Design',
    description: 'Dekoracyjny wazon ceramiczny o dynamicznej geometrii fasetowej wykończony złotą krawędzią wlewu.',
    format: 'glb',
  },
];

/**
 * Pobiera listę modeli z pliku /models.json
 */
export async function fetchModelsFromConfig(): Promise<ModelItem[]> {
  try {
    const response = await fetch('/models.json', { cache: 'no-cache' });
    if (!response.ok) {
      return INITIAL_SAMPLE_MODELS;
    }
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return data.map((item: any) => {
        // Określenie formatu na podstawie rozszerzenia pliku
        const filename = item.file || '';
        const lower = filename.toLowerCase();
        let format: 'glb' | 'gltf' | 'obj' | 'stl' | '3mf' = 'glb';
        if (lower.endsWith('.obj')) format = 'obj';
        else if (lower.endsWith('.stl')) format = 'stl';
        else if (lower.endsWith('.3mf')) format = '3mf';
        else if (lower.endsWith('.gltf')) format = 'gltf';

        // Jeśli ścieżka nie zaczyna się od http lub /, dodaj /models/
        const filePath = filename.startsWith('http') || filename.startsWith('/')
          ? filename
          : `/models/${filename}`;

        return {
          id: item.id || filename.replace(/\.[^/.]+$/, ''),
          name: item.name || 'Model 3D',
          file: filePath,
          category: item.category || 'Ogólne',
          description: item.description || '',
          format,
        };
      });
    }
    return INITIAL_SAMPLE_MODELS;
  } catch (err) {
    console.warn('Nie udało się wczytać /models.json, używam domyślnych modeli:', err);
    return INITIAL_SAMPLE_MODELS;
  }
}
