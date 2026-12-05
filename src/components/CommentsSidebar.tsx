/**
 * Prawy panel boczny z zakładkami Komentarze i Obrazy (zgodny z układem PDF)
 */
import React, { useState, useRef } from 'react';
import {
  Paperclip,
  Send,
  Image as ImageIcon,
  MessageSquare,
  MapPin,
  X,
  Plus,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { AnnotationComment, AttachedImage } from '../types';

interface CommentsSidebarProps {
  comments: AnnotationComment[];
  images: AttachedImage[];
  activeCommentId: string | null;
  pendingPinPosition: [number, number, number] | null;
  showPins: boolean;
  onTogglePins: () => void;
  onClearPendingPin: () => void;
  onSelectComment: (commentId: string) => void;
  onAddComment: (text: string, attachment?: AttachedImage) => void;
  onReplyComment: (commentId: string, text: string) => void;
  onDeleteComment: (commentId: string) => void;
  onUploadImageOnly: (image: AttachedImage) => void;
  onPreviewImage: (image: AttachedImage) => void;
  onCloseMobile?: () => void;
}

type SidebarTab = 'comments' | 'images';

export const CommentsSidebar: React.FC<CommentsSidebarProps> = ({
  comments,
  images,
  activeCommentId,
  pendingPinPosition,
  showPins,
  onTogglePins,
  onClearPendingPin,
  onSelectComment,
  onAddComment,
  onReplyComment,
  onDeleteComment,
  onUploadImageOnly,
  onPreviewImage,
  onCloseMobile,
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('comments');
  const [draftText, setDraftText] = useState('');
  const [draftAttachment, setDraftAttachment] = useState<AttachedImage | null>(null);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const commentImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'comment' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const newImg: AttachedImage = {
      id: `img-${Date.now()}`,
      name: file.name,
      url,
      caption: 'Obraz dodany przez użytkownika',
      tag: 'Załącznik',
      uploadedBy: 'Ty',
      timestamp: 'Przed chwilą',
    };

    if (mode === 'comment') {
      setDraftAttachment(newImg);
    } else {
      onUploadImageOnly(newImg);
    }
    e.target.value = '';
  };

  const handleSubmitComment = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed && !draftAttachment) return;

    onAddComment(trimmed || 'Załączono obraz referencyjny.', draftAttachment || undefined);
    setDraftText('');
    setDraftAttachment(null);
  };

  const handleSubmitReply = (commentId: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onReplyComment(commentId, trimmed);
    setReplyText('');
    setReplyingToId(null);
  };

  return (
    <aside
      aria-label="Panel komentarzy i obrazów"
      className="w-full md:w-[340px] lg:w-[370px] h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 flex flex-col shrink-0 z-20 select-text"
    >
      {/* Niewidoczne inputy do obrazów */}
      <input
        ref={commentImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageSelect(e, 'comment')}
      />
      <input
        ref={galleryImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageSelect(e, 'gallery')}
      />

      {/* Zakładki na górze panelu (identyczne z Viewer PDF) */}
      <div className="px-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-white dark:bg-zinc-900">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={`relative py-3.5 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'comments'
                ? 'text-[#FF5E1E]'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span>Komentarze</span>
            <span
              className={`min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full flex items-center justify-center leading-none ${
                activeTab === 'comments'
                  ? 'bg-[#FF5E1E] text-white'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {comments.length}
            </span>
            {activeTab === 'comments' && (
              <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#FF5E1E]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`relative py-3.5 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'images'
                ? 'text-[#FF5E1E]'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span>Obrazy</span>
            {images.length > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 leading-none">
                {images.length}
              </span>
            )}
            {activeTab === 'images' && (
              <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#FF5E1E]" />
            )}
          </button>
        </div>

        {/* Przycisk zamknięcia panelu na urządzeniach mobilnych */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            aria-label="Zamknij panel"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Zawartość zakładki KOMENTARZE */}
      {activeTab === 'comments' ? (
        <>
          {comments.some((c) => Boolean(c.position)) && (
            <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900 flex items-center justify-between text-[11px] shrink-0">
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                Pinezki na modelu ({comments.filter((c) => Boolean(c.position)).length})
              </span>
              <button
                type="button"
                onClick={onTogglePins}
                className={`px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  showPins
                    ? 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                    : 'bg-orange-50 dark:bg-orange-950/40 text-[#FF5E1E]'
                }`}
              >
                {showPins ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Ukryj pinezki</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pokaż pinezki</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-zinc-900">
            {comments.length === 0 ? (
              <div className="py-12 px-4 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mb-3">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Brak komentarzy
                </p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                  Użyj narzędzia pinezki po lewej lub napisz wiadomość poniżej.
                </p>
              </div>
            ) : (
              comments.map((comment) => {
                const isActive = activeCommentId === comment.id;

                return (
                  <div
                    key={comment.id}
                    onClick={() => onSelectComment(comment.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#FF5E1E] bg-orange-50/35 dark:bg-orange-950/15'
                        : 'border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    {/* Nagłówek komentarza (bez statusów) */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: isActive ? '#FF5E1E' : comment.avatarColor,
                          }}
                        >
                          {comment.number}
                        </span>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {comment.author}
                        </span>
                        <span className="text-[11px] text-zinc-400 shrink-0">
                          &bull; {comment.timestamp}
                        </span>
                      </div>
                    </div>

                    {/* Treść */}
                    <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {comment.text}
                    </p>

                    {/* Miniatura załączonego obrazu */}
                    {comment.attachment && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewImage(comment.attachment!);
                        }}
                        className="mt-2.5 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 group relative"
                      >
                        <img
                          src={comment.attachment.url}
                          alt={comment.attachment.name}
                          className="w-full h-24 object-cover group-hover:scale-[1.02] transition-transform"
                        />
                        <div className="px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800/90 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                          <span className="truncate">{comment.attachment.name}</span>
                          <span className="text-[#FF5E1E] text-[10px]">Podgląd</span>
                        </div>
                      </div>
                    )}

                    {/* Odpowiedzi w wątku */}
                    {comment.replies.length > 0 && (
                      <div className="mt-2.5 pl-3 border-l-2 border-zinc-200 dark:border-zinc-700 space-y-2">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="text-[11px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                {reply.author}
                              </span>
                              <span className="text-zinc-400">&bull; {reply.timestamp}</span>
                            </div>
                            <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{reply.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Formularz odpowiedzi inline */}
                    {replyingToId === comment.id && (
                      <div
                        className="mt-2.5 flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSubmitReply(comment.id);
                          }}
                          placeholder="Napisz odpowiedź..."
                          autoFocus
                          className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#FF5E1E]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSubmitReply(comment.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FF5E1E] text-white text-xs font-medium hover:bg-orange-600 cursor-pointer"
                        >
                          Wyślij
                        </button>
                      </div>
                    )}

                    {/* Stopka karty */}
                    <div
                      className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/70 flex items-center justify-between text-[11px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingToId(replyingToId === comment.id ? null : comment.id);
                          setReplyText('');
                        }}
                        className="font-medium text-[#FF5E1E] hover:underline cursor-pointer"
                      >
                        Odpowiedz
                      </button>

                      <div className="flex items-center gap-2 min-w-0">
                        {comment.partLabel && (
                          <span className="text-zinc-400 dark:text-zinc-500 truncate max-w-[130px]">
                            {comment.partLabel}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteComment(comment.id)}
                          className="p-1 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          title={comment.position ? 'Usuń pinezkę i komentarz' : 'Usuń komentarz'}
                          aria-label="Usuń komentarz"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Karta referencyjnego rysunku technicznego */}
            {images.length > 0 && (
              <div
                onClick={() => onPreviewImage(images[0])}
                className="p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                    <ImageIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="truncate">{images[0].name}</span>
                  </div>
                  {images[0].tag && (
                    <span className="text-[10px] font-medium text-zinc-400 shrink-0">
                      {images[0].tag}
                    </span>
                  )}
                </div>
                <div className="rounded-xl overflow-hidden bg-white border border-zinc-200 dark:border-zinc-800">
                  <img
                    src={images[0].url}
                    alt={images[0].name}
                    className="w-full h-28 object-contain p-1"
                  />
                </div>
                {images[0].caption && (
                  <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                    {images[0].caption}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Dolny formularz dodawania komentarza */}
          <form
            onSubmit={handleSubmitComment}
            className="p-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0"
          >
            {pendingPinPosition && (
              <div className="mb-2 px-2.5 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 flex items-center justify-between text-[11px] text-[#FF5E1E]">
                <span className="flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  Wybrano punkt na modelu 3D
                </span>
                <button
                  type="button"
                  onClick={onClearPendingPin}
                  className="p-0.5 hover:bg-orange-200/50 rounded cursor-pointer"
                  aria-label="Usuń przypięty punkt"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {draftAttachment && (
              <div className="mb-2 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={draftAttachment.url}
                    alt={draftAttachment.name}
                    className="w-9 h-9 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate">
                    {draftAttachment.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDraftAttachment(null)}
                  className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitComment();
                }
              }}
              placeholder="Dodaj komentarz..."
              rows={2}
              className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#FF5E1E] focus:bg-white dark:focus:bg-zinc-800 resize-none transition-colors"
            />

            <div className="mt-2.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => commentImageInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>Dołącz obraz</span>
              </button>

              <button
                type="submit"
                disabled={!draftText.trim() && !draftAttachment}
                className="px-4 py-1.5 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 disabled:opacity-45 disabled:hover:bg-[#FF5E1E] text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Wyślij</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </form>
        </>
      ) : (
        /* Zakładka OBRAZY */
        <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-zinc-900">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Materiały referencyjne
              </h3>
              <p className="text-[11px] text-zinc-400">
                Rysunki CAD, zdjęcia i zrzuty ekranu
              </p>
            </div>
            <button
              type="button"
              onClick={() => galleryImageInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 text-white text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Dodaj</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {images.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-400">
                Brak dodanych obrazów referencyjnych.
              </div>
            ) : (
              images.map((img) => (
                <div
                  key={img.id}
                  onClick={() => onPreviewImage(img)}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900 hover:border-[#FF5E1E]/60 transition-all cursor-pointer group"
                >
                  <div className="bg-white dark:bg-zinc-950 overflow-hidden border-b border-zinc-100 dark:border-zinc-800">
                    <img
                      src={img.url}
                      alt={img.name}
                      className="w-full h-36 object-contain p-1.5 group-hover:scale-[1.02] transition-transform"
                    />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {img.name}
                      </span>
                      {img.tag && (
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-zinc-500">
                          {img.tag}
                        </span>
                      )}
                    </div>
                    {img.caption && (
                      <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        {img.caption}
                      </p>
                    )}
                    {(img.uploadedBy || img.timestamp) && (
                      <div className="mt-2 text-[10px] text-zinc-400">
                        {img.uploadedBy} {img.timestamp && `• ${img.timestamp}`}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
