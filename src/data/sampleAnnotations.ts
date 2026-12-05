/**
 * Przykładowe adnotacje, komentarze i rysunki techniczne.
 * Domyślne komentarze oraz rysunek techniczny z PDF są przypisane WYŁĄCZNIE do modelu "example".
 * Każdy inny model zaczyna z własną, niezależną przestrzenią komentarzy i obrazów.
 */
import { AnnotationComment, AttachedImage } from '../types';

export function getInitialImagesForModel(modelId: string): AttachedImage[] {
  if (modelId !== 'example') {
    return [];
  }

  return [
    {
      id: 'img-cad-example',
      name: 'Rysunek_techniczny_443.pdf',
      url: '/assets/aistudio/example_drawing_preview.png',
      pdfUrl: '/assets/aistudio/example_b57832a9.pdf',
      caption: 'Rysunek techniczny CAD 443 (112 × 110.01 mm, wymiary i przekroje).',
      tag: 'CAD Ref',
      uploadedBy: 'Alberta Filipava',
      timestamp: '22.11.2026',
    },
  ];
}

export function getInitialCommentsForModel(modelId: string): AnnotationComment[] {
  if (modelId !== 'example') {
    return [];
  }

  return [
    {
      id: 'comment-example-1',
      number: 1,
      author: 'Anna K.',
      initials: 'AK',
      avatarColor: '#FF5E1E',
      timestamp: '2 min temu',
      text: 'Proszę sprawdzić grubość ścianki przy króćcu 40 mm względem rysunku 443.',
      partLabel: 'Króciec Ø40',
      position: [-0.55, 0.72, 0.35],
      replies: [],
    },
    {
      id: 'comment-example-2',
      number: 2,
      author: 'Dawid R.',
      initials: 'DR',
      avatarColor: '#4DA1FF',
      timestamp: '1 godz. temu',
      text: 'Zweryfikować rozstaw otworów na kołnierzu górnym oraz żeberka chłodzące.',
      partLabel: 'Kołnierz górny',
      position: [0.22, 1.55, 0.25],
      replies: [],
    },
    {
      id: 'comment-example-3',
      number: 3,
      author: 'Zespół Studio',
      initials: 'ZS',
      avatarColor: '#71717A',
      timestamp: 'Wczoraj',
      text: 'Model znormalizowany zgodnie z dokumentacją techniczną CAD 443 (112 × 110.01 mm).',
      partLabel: 'Korpus główny',
      position: [0.15, 0.45, -0.32],
      replies: [],
    },
  ];
}
