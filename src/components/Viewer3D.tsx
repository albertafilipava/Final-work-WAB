/**
 * Główny komponent widoku 3D oparty o Three.js, React Three Fiber i Drei.
 * Obsługuje stabilne przybliżanie/obracanie, pinezki 3D oraz przestrzenne rysowanie 3D bezpośrednio na obiekcie.
 */
import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Html,
  Line,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { MapPin, Trash2, X } from 'lucide-react';
import {
  ViewPreset,
  ThemeMode,
  ViewerTool,
  AnnotationComment,
  DrawingStroke,
  DrawingPoint3D,
} from '../types';

interface Viewer3DProps {
  modelScene: THREE.Object3D | null;
  activePreset: ViewPreset | null;
  onPresetHandled: () => void;
  theme: ThemeMode;
  activeTool: ViewerTool;
  showAnnotations: boolean;
  showPins?: boolean;
  comments: AnnotationComment[];
  activeCommentId: string | null;
  pendingPinPosition: [number, number, number] | null;
  strokes: DrawingStroke[];
  drawColor: string;
  drawWidth: number;
  onSelectComment: (commentId: string | null) => void;
  onPlacePin: (position: [number, number, number]) => void;
  onQuickReply: (commentId: string, text: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onAddStroke: (stroke: DrawingStroke) => void;
  onDeleteStroke: (strokeId: string) => void;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _camDir = new THREE.Vector3();
const _hitVec = new THREE.Vector3();
const _normalMat = new THREE.Matrix3();
const _worldNormal = new THREE.Vector3();
const _plane = new THREE.Plane();

/**
 * Kontroler kamery i stabilnego dopasowania widoku do znormalizowanego modelu
 */
function CameraController({
  modelScene,
  activePreset,
  onPresetHandled,
  controlsRef,
  isAnimatingRef,
}: {
  modelScene: THREE.Object3D | null;
  activePreset: ViewPreset | null;
  onPresetHandled: () => void;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  isAnimatingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const targetPosRef = useRef<THREE.Vector3 | null>(null);
  const targetLookRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.7, 0));

  // Ustawienie stabilnego kadru przy wczytaniu nowego modelu
  useEffect(() => {
    if (!modelScene) return;
    const centerY = typeof modelScene.userData.centerY === 'number' ? modelScene.userData.centerY : 0.7;

    isAnimatingRef.current = false;
    targetPosRef.current = null;
    targetLookRef.current.set(0, centerY, 0);

    camera.position.set(2.4, centerY + 1.0, 2.8);
    camera.lookAt(0, centerY, 0);

    if (controlsRef.current) {
      controlsRef.current.target.set(0, centerY, 0);
      controlsRef.current.update();
    }
  }, [modelScene, camera, controlsRef, isAnimatingRef]);

  // Obsługa przycisków widoków (Przód, Góra, Bok, Izometria, Reset)
  useEffect(() => {
    if (!activePreset) return;

    const centerY =
      modelScene && typeof modelScene.userData.centerY === 'number'
        ? modelScene.userData.centerY
        : 0.7;

    targetLookRef.current.set(0, centerY, 0);

    const currentTarget = controlsRef.current ? controlsRef.current.target : targetLookRef.current;
    const currentDist = camera.position.distanceTo(currentTarget) || 3.6;
    const dist = Math.max(2.0, Math.min(currentDist, 7.5));

    let targetX = 0;
    let targetY = centerY;
    let targetZ = 0;

    switch (activePreset) {
      case 'front':
        targetX = 0;
        targetY = centerY;
        targetZ = dist;
        break;
      case 'top':
        targetX = 0.001;
        targetY = centerY + dist;
        targetZ = 0.001;
        break;
      case 'side':
        targetX = dist;
        targetY = centerY;
        targetZ = 0;
        break;
      case 'isometric': {
        const iso = dist * 0.62;
        targetX = iso;
        targetY = centerY + iso * 0.85;
        targetZ = iso;
        break;
      }
      case 'reset':
        targetX = 2.4;
        targetY = centerY + 1.0;
        targetZ = 2.8;
        break;
    }

    targetPosRef.current = new THREE.Vector3(targetX, targetY, targetZ);
    isAnimatingRef.current = true;
    onPresetHandled();
  }, [activePreset, modelScene, camera, controlsRef, isAnimatingRef, onPresetHandled]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current || !targetPosRef.current) return;

    const factor = 1 - Math.exp(-8 * delta);
    camera.position.lerp(targetPosRef.current, factor);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookRef.current, factor);
      controlsRef.current.update();
    }

    if (camera.position.distanceTo(targetPosRef.current) < 0.015) {
      camera.position.copy(targetPosRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(targetLookRef.current);
        controlsRef.current.update();
      }
      isAnimatingRef.current = false;
      targetPosRef.current = null;
    }
  });

  return null;
}

/**
 * Przestrzenne rysowanie 3D bezpośrednio na powierzchni obiektu i w przestrzeni wokół niego,
 * oraz gumka wymazująca linie 3D.
 */
function SpatialDrawingStage({
  modelScene,
  modelGroupRef,
  activeTool,
  showAnnotations,
  strokes,
  drawColor,
  drawWidth,
  onAddStroke,
  onDeleteStroke,
}: {
  modelScene: THREE.Object3D | null;
  modelGroupRef: React.RefObject<THREE.Group | null>;
  activeTool: ViewerTool;
  showAnnotations: boolean;
  strokes: DrawingStroke[];
  drawColor: string;
  drawWidth: number;
  onAddStroke: (stroke: DrawingStroke) => void;
  onDeleteStroke: (strokeId: string) => void;
}) {
  const { camera, gl } = useThree();
  const [draftPoints, setDraftPoints] = useState<DrawingPoint3D[]>([]);
  const draftPointsRef = useRef<DrawingPoint3D[]>([]);
  const isDrawingRef = useRef(false);
  const isErasingRef = useRef(false);

  // Przechowujemy aktualną płaszczyznę głębokości do płynnego rysowania poza krawędzią modelu
  const drawPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));

  useEffect(() => {
    if (activeTool !== 'draw' && activeTool !== 'erase') {
      isDrawingRef.current = false;
      isErasingRef.current = false;
      draftPointsRef.current = [];
      setDraftPoints([]);
      return;
    }

    const dom = gl.domElement;

    const updateRaycaster = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
    };

    const samplePointIn3D = (clientX: number, clientY: number, isStart: boolean): DrawingPoint3D | null => {
      updateRaycaster(clientX, clientY);
      camera.getWorldDirection(_camDir);

      // 1. Najpierw sprawdzamy trafienie w powierzchnię modelu 3D
      if (modelGroupRef.current) {
        const hits = _raycaster.intersectObject(modelGroupRef.current, true);
        if (hits.length > 0) {
          const hit = hits[0];
          _hitVec.copy(hit.point);

          // Lekkie odsunięcie wzdłuż normalnej powierzchni lub do kamery, żeby linia nie znikała w siatce
          if (hit.face) {
            _normalMat.getNormalMatrix(hit.object.matrixWorld);
            _worldNormal.copy(hit.face.normal).applyMatrix3(_normalMat).normalize();
            _hitVec.addScaledVector(_worldNormal, 0.012);
          } else {
            _hitVec.addScaledVector(_camDir, -0.012);
          }

          // Aktualizujemy płaszczyznę głębi na wypadek wyjścia kursora poza obrys modelu
          drawPlaneRef.current.setFromNormalAndCoplanarPoint(_camDir, _hitVec);

          return [
            Number(_hitVec.x.toFixed(4)),
            Number(_hitVec.y.toFixed(4)),
            Number(_hitVec.z.toFixed(4)),
          ];
        }
      }

      // 2. Jeśli startujemy poza modelem, zakotwiczamy płaszczyznę w środku obiektu
      if (isStart) {
        const centerY =
          modelScene && typeof modelScene.userData.centerY === 'number'
            ? modelScene.userData.centerY
            : 0.7;
        _plane.setFromNormalAndCoplanarPoint(_camDir, new THREE.Vector3(0, centerY, 0));
        drawPlaneRef.current.copy(_plane);
      }

      // 3. Przecięcie promienia z aktualną płaszczyzną 3D
      if (_raycaster.ray.intersectPlane(drawPlaneRef.current, _hitVec)) {
        return [
          Number(_hitVec.x.toFixed(4)),
          Number(_hitVec.y.toFixed(4)),
          Number(_hitVec.z.toFixed(4)),
        ];
      }

      return null;
    };

    const tryEraseAt = (clientX: number, clientY: number) => {
      updateRaycaster(clientX, clientY);
      const thresholdSq = 0.09 * 0.09;

      for (const stroke of strokes) {
        for (const p of stroke.points) {
          _hitVec.set(p[0], p[1], p[2]);
          if (_raycaster.ray.distanceSqToPoint(_hitVec) <= thresholdSq) {
            onDeleteStroke(stroke.id);
            return;
          }
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      if (activeTool === 'draw') {
        dom.setPointerCapture(e.pointerId);
        isDrawingRef.current = true;
        const pt = samplePointIn3D(e.clientX, e.clientY, true);
        if (pt) {
          draftPointsRef.current = [pt];
          setDraftPoints([pt]);
        }
      } else if (activeTool === 'erase') {
        dom.setPointerCapture(e.pointerId);
        isErasingRef.current = true;
        tryEraseAt(e.clientX, e.clientY);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activeTool === 'draw' && isDrawingRef.current) {
        const pt = samplePointIn3D(e.clientX, e.clientY, false);
        if (!pt) return;

        const prev = draftPointsRef.current[draftPointsRef.current.length - 1];
        if (prev) {
          const dx = pt[0] - prev[0];
          const dy = pt[1] - prev[1];
          const dz = pt[2] - prev[2];
          if (dx * dx + dy * dy + dz * dz < 0.00025) return;
        }

        const next = [...draftPointsRef.current, pt];
        draftPointsRef.current = next;
        setDraftPoints(next);
      } else if (activeTool === 'erase' && isErasingRef.current) {
        tryEraseAt(e.clientX, e.clientY);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      try {
        if (dom.hasPointerCapture(e.pointerId)) {
          dom.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignoruj jeśli zwolniono
      }

      if (activeTool === 'draw' && isDrawingRef.current) {
        isDrawingRef.current = false;
        const pts = draftPointsRef.current;
        if (pts.length >= 2) {
          onAddStroke({
            id: `stroke3d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            points: pts,
            color: drawColor,
            width: drawWidth,
          });
        } else if (pts.length === 1) {
          // Pojedyncze kliknięcie = krótka kropka 3D
          const p = pts[0];
          onAddStroke({
            id: `stroke3d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            points: [p, [p[0] + 0.005, p[1] + 0.005, p[2] + 0.005]],
            color: drawColor,
            width: drawWidth,
          });
        }
        draftPointsRef.current = [];
        setDraftPoints([]);
      }

      isErasingRef.current = false;
    };

    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerup', handlePointerUp);
    dom.addEventListener('pointercancel', handlePointerUp);

    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerup', handlePointerUp);
      dom.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [
    activeTool,
    camera,
    drawColor,
    drawWidth,
    gl,
    modelGroupRef,
    modelScene,
    onAddStroke,
    onDeleteStroke,
    strokes,
  ]);

  if (!showAnnotations) return null;

  return (
    <group>
      {strokes.map((stroke) => (
        <Line
          key={stroke.id}
          points={stroke.points}
          color={stroke.color}
          lineWidth={stroke.width}
          onClick={(e) => {
            if (activeTool === 'erase') {
              e.stopPropagation();
              onDeleteStroke(stroke.id);
            }
          }}
        />
      ))}

      {draftPoints.length >= 2 && (
        <Line
          points={draftPoints}
          color={drawColor}
          lineWidth={drawWidth}
        />
      )}
    </group>
  );
}

/**
 * Kontener modelu obsługujący przypinanie pinezek komentarzy 3D
 */
function ModelContainer({
  scene,
  modelGroupRef,
  activeTool,
  onPlacePin,
}: {
  scene: THREE.Object3D;
  modelGroupRef: React.RefObject<THREE.Group | null>;
  activeTool: ViewerTool;
  onPlacePin: (position: [number, number, number]) => void;
}) {
  const handleModelClick = (e: ThreeEvent<MouseEvent>) => {
    if (activeTool !== 'pin') return;
    e.stopPropagation();
    const p = e.point;
    onPlacePin([
      Number(p.x.toFixed(3)),
      Number(p.y.toFixed(3)),
      Number(p.z.toFixed(3)),
    ]);
  };

  return (
    <group ref={modelGroupRef}>
      <primitive object={scene} onClick={handleModelClick} />
    </group>
  );
}

/**
 * Interaktywne pinezki komentarzy 3D oraz aktywny dymek na modelu
 */
function AnnotationPinsLayer({
  comments,
  activeCommentId,
  pendingPinPosition,
  onSelectComment,
  onQuickReply,
  onDeleteComment,
}: {
  comments: AnnotationComment[];
  activeCommentId: string | null;
  pendingPinPosition: [number, number, number] | null;
  onSelectComment: (commentId: string | null) => void;
  onQuickReply: (commentId: string, text: string) => void;
  onDeleteComment?: (commentId: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setReplyOpen(false);
    setReplyText('');
  }, [activeCommentId]);

  return (
    <>
      {comments
        .filter((c) => Boolean(c.position))
        .map((comment) => {
          const pos = comment.position!;
          const isActive = activeCommentId === comment.id;

          return (
            <Html key={comment.id} position={pos} center zIndexRange={[15, 0]}>
              <div className="relative flex flex-col items-center">
                {isActive && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mb-3 w-72 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl shadow-zinc-950/12 p-3.5 text-left animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-7 h-7 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: comment.avatarColor }}
                        >
                          {comment.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                              {comment.author}
                            </span>
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {comment.timestamp}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectComment(null)}
                        className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        aria-label="Zamknij dymek"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mb-3">
                      &bdquo;{comment.text}&rdquo;
                    </p>

                    {replyOpen && (
                      <div className="mb-2.5 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && replyText.trim()) {
                              onQuickReply(comment.id, replyText.trim());
                              setReplyText('');
                              setReplyOpen(false);
                            }
                          }}
                          placeholder="Odpowiedz..."
                          autoFocus
                          className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#FF5E1E]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (replyText.trim()) {
                              onQuickReply(comment.id, replyText.trim());
                              setReplyText('');
                              setReplyOpen(false);
                            }
                          }}
                          className="px-2 py-1 rounded-lg bg-[#FF5E1E] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          OK
                        </button>
                      </div>
                    )}

                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                      {onDeleteComment ? (
                        <button
                          type="button"
                          onClick={() => onDeleteComment(comment.id)}
                          className="px-2 py-1 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1 cursor-pointer transition-colors"
                          title="Usuń pinezkę"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Usuń</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => setReplyOpen((prev) => !prev)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#FF5E1E] hover:bg-orange-50 dark:hover:bg-orange-950/30 cursor-pointer transition-colors"
                      >
                        Odpowiedz
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectComment(isActive ? null : comment.id);
                  }}
                  className={`w-7 h-7 rounded-full font-bold text-xs text-white flex items-center justify-center shadow-lg transition-transform cursor-pointer border-2 border-white dark:border-zinc-900 ${
                    isActive ? 'scale-120 ring-4 ring-[#FF5E1E]/30' : 'hover:scale-110'
                  }`}
                  style={{
                    backgroundColor: isActive ? '#FF5E1E' : comment.avatarColor,
                  }}
                  title={`${comment.author}: ${comment.text}`}
                >
                  {comment.number}
                </button>
              </div>
            </Html>
          );
        })}

      {pendingPinPosition && (
        <Html position={pendingPinPosition} center zIndexRange={[15, 0]}>
          <div className="w-8 h-8 rounded-full bg-[#FF5E1E] text-white flex items-center justify-center shadow-lg border-2 border-white ring-4 ring-orange-500/25 pointer-events-none">
            <MapPin className="w-4 h-4" />
          </div>
        </Html>
      )}
    </>
  );
}

export const Viewer3D: React.FC<Viewer3DProps> = ({
  modelScene,
  activePreset,
  onPresetHandled,
  theme,
  activeTool,
  showAnnotations,
  showPins = true,
  comments,
  activeCommentId,
  pendingPinPosition,
  strokes,
  drawColor,
  drawWidth,
  onSelectComment,
  onPlacePin,
  onQuickReply,
  onDeleteComment,
  onAddStroke,
  onDeleteStroke,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const isAnimatingRef = useRef<boolean>(false);

  const isDark = theme === 'dark';
  const orbitEnabled = activeTool === 'orbit' || activeTool === 'pin';

  const cursorClass =
    activeTool === 'pin' || activeTool === 'draw'
      ? 'cursor-crosshair'
      : activeTool === 'erase'
      ? 'cursor-cell'
      : '';

  return (
    <div
      className={`relative w-full h-full overflow-hidden transition-colors duration-300 ${cursorClass}`}
      style={{
        background: isDark
          ? 'radial-gradient(circle at 50% 45%, #18181b 0%, #0f172a 55%, #020617 100%)'
          : 'radial-gradient(circle at 50% 45%, #f2f3f5 0%, #e6e8ec 100%)',
      }}
    >
      <Canvas
        camera={{ position: [2.4, 1.7, 2.8], fov: 42, near: 0.05, far: 100 }}
        shadows
        onPointerMissed={() => {
          if (activeTool === 'orbit') {
            onSelectComment(null);
          }
        }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDark ? 1.05 : 1.15,
        }}
      >
        {/* Oświetlenie studyjne */}
        <ambientLight intensity={isDark ? 0.35 : 0.65} />
        <hemisphereLight
          args={[
            isDark ? 0x94a3b8 : 0xffffff,
            isDark ? 0x09090b : 0xe2e8f0,
            isDark ? 0.5 : 0.75,
          ]}
        />
        <directionalLight
          position={[5, 8, 4]}
          intensity={isDark ? 1.4 : 1.8}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={25}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-4, 3, -4]}
          intensity={isDark ? 0.4 : 0.6}
          color={isDark ? 0xfdba74 : 0xffffff}
        />

        {/* Odbicia otoczenia */}
        <Environment preset="studio" />

        {/* Stabilny kontroler kamery */}
        <CameraController
          modelScene={modelScene}
          activePreset={activePreset}
          onPresetHandled={onPresetHandled}
          controlsRef={controlsRef}
          isAnimatingRef={isAnimatingRef}
        />

        {/* Znormalizowany model 3D */}
        {modelScene && (
          <ModelContainer
            scene={modelScene}
            modelGroupRef={modelGroupRef}
            activeTool={activeTool}
            onPlacePin={onPlacePin}
          />
        )}

        {/* Przestrzenne rysunki 3D zakotwiczone na obiekcie */}
        <SpatialDrawingStage
          modelScene={modelScene}
          modelGroupRef={modelGroupRef}
          activeTool={activeTool}
          showAnnotations={showAnnotations}
          strokes={strokes}
          drawColor={drawColor}
          drawWidth={drawWidth}
          onAddStroke={onAddStroke}
          onDeleteStroke={onDeleteStroke}
        />

        {/* Warstwa pinezek komentarzy 3D */}
        {((showAnnotations && showPins) || pendingPinPosition) && (
          <AnnotationPinsLayer
            comments={showAnnotations && showPins ? comments : []}
            activeCommentId={activeCommentId}
            pendingPinPosition={pendingPinPosition}
            onSelectComment={onSelectComment}
            onQuickReply={onQuickReply}
            onDeleteComment={onDeleteComment}
          />
        )}

        {/* Miękkie cienie kontaktowe na podłożu */}
        <ContactShadows
          position={[0, -0.005, 0]}
          opacity={isDark ? 0.65 : 0.34}
          scale={6}
          blur={1.9}
          far={4}
          resolution={512}
          color={isDark ? '#000000' : '#18181b'}
        />

        {/* Stabilne sterowanie OrbitControls */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enabled={orbitEnabled}
          enableDamping
          dampingFactor={0.07}
          minDistance={0.65}
          maxDistance={12}
          rotateSpeed={0.8}
          zoomSpeed={0.85}
          panSpeed={0.8}
          screenSpacePanning
          zoomToCursor={false}
          onStart={() => {
            isAnimatingRef.current = false;
          }}
        />
      </Canvas>
    </div>
  );
};
