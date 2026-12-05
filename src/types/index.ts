/**
 * Typy danych dla aplikacji Annota3D
 */

export type ModelFormat = 'glb' | 'gltf' | 'obj' | 'stl' | '3mf';

export interface ModelItem {
  id: string;
  name: string;
  file: string; // URL lub ścieżka do pliku
  category?: string;
  description: string;
  format: ModelFormat;
  isCustom?: boolean;
  fileSize?: number;
}

export interface ModelStats {
  vertices: number;
  triangles: number;
  dimensions: {
    x: number;
    y: number;
    z: number;
  };
}

export type ViewPreset = 'front' | 'top' | 'side' | 'isometric' | 'reset';

export type ThemeMode = 'light' | 'dark';

export type ViewerTool = 'orbit' | 'pin' | 'draw' | 'erase';

export interface CommentReply {
  id: string;
  author: string;
  initials: string;
  color: string;
  text: string;
  timestamp: string;
}

export interface AttachedImage {
  id: string;
  name: string;
  url: string;
  pdfUrl?: string;
  caption?: string;
  tag?: string;
  uploadedBy?: string;
  timestamp?: string;
}

export interface AnnotationComment {
  id: string;
  number: number;
  author: string;
  initials: string;
  avatarColor: string;
  timestamp: string;
  text: string;
  partLabel?: string;
  position?: [number, number, number];
  replies: CommentReply[];
  attachment?: AttachedImage;
}

export type DrawingPoint3D = [number, number, number];

export interface DrawingStroke {
  id: string;
  points: DrawingPoint3D[];
  color: string;
  width: number;
}
