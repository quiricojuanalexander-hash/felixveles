import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../../lib/firebase';
import { usePlatform } from '../../context/PlatformContext';
import {
  AUDIENCE_LABELS,
  type BrandValue,
  type CourseAccess,
  type KnowledgeAudience,
  type KnowledgeEntry,
  type Lesson,
  type Product,
  type Testimonial,
  type UnansweredQuestion,
  type VideoType,
} from '../../types/domain';

export function CoursesLessonsTab() {
  const { courses, lessons, refreshCatalog, showToast } = usePlatform();
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || 'nivel-1');
  const [editing, setEditing] = useState<Partial<Lesson> | null>(null);
  const [saving, setSaving] = useState(false);

  const courseLessons = lessons
    .filter((l) => l.courseId === selectedCourseId)
    .sort((a, b) => a.order - b.order);

  const startNew = () => {
    setEditing({
      id: sanitizeId(`${selectedCourseId}-v${courseLessons.length + 1}-${Date.now().toString(36).slice(-3)}`),
      courseId: selectedCourseId,
      title: '',
      description: '',
      videoUrl: '',
      videoType: 'youtube',
      thumbnailUrl: '',
      duration: '08:00',
      transcript: '',
      order: courseLessons.length + 1,
      access: selectedCourseId === 'nivel-1' ? 'free' : 'members',
      active: true,
      isDemo: false,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.id || !editing.title?.trim() || !editing.courseId) return;
    setSaving(true);
    try {
      const payload: Lesson = {
        id: sanitizeId(editing.id),
        courseId: sanitizeId(editing.courseId),
        title: editing.title.trim().slice(0, 180),
        description: (editing.description || '').slice(0, 1500),
        videoUrl: (editing.videoUrl || '').slice(0, 1000),
        videoType: (editing.videoType || 'pending') as VideoType,
        thumbnailUrl: (editing.thumbnailUrl || '').slice(0, 1000),
        duration: (editing.duration || '').slice(0, 32),
        transcript: (editing.transcript || '').slice(0, 4000),
        order: Number(editing.order) || 1,
        access: (editing.access || 'members') as CourseAccess,
        active: editing.active !== false,
        isDemo: Boolean(editing.isDemo),
      };
      await setDoc(doc(db, 'lessons', payload.id), payload);
      await refreshCatalog();
      setEditing(null);
      showToast('Lección guardada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `lessons/${editing.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lessonId: string) => {
    try {
      await deleteDoc(doc(db, 'lessons', lessonId));
      await refreshCatalog();
      showToast('Lección eliminada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `lessons/${lessonId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1">
          {courses
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCourseId(c.id)}
                className={`px-3.5 py-2 text-xs font-medium border cursor-pointer ${
                  selectedCourseId === c.id
                    ? 'bg-[#1A4331] text-white border-[#1A4331]'
                    : 'bg-white text-[#141D19] border-[#E4E1D8]'
                }`}
              >
                Nivel {c.level}
              </button>
            ))}
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nueva lección
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#E4E1D8] p-6 space-y-4">
          <p className="text-sm font-semibold text-[#141D19]">
            Editar lección / video ({selectedCourseId})
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Título *</label>
              <input
                required
                value={editing.title || ''}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Orden</label>
              <input
                type="number"
                value={editing.order ?? 1}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Tipo de video</label>
              <select
                value={editing.videoType || 'youtube'}
                onChange={(e) => setEditing({ ...editing, videoType: e.target.value as VideoType })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              >
                <option value="youtube">Enlace de YouTube</option>
                <option value="external">Enlace de video externo (MP4)</option>
                <option value="pending">Pendiente de carga</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">URL del video</label>
              <input
                value={editing.videoUrl || ''}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... o URL directa .mp4"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Duración</label>
              <input
                value={editing.duration || ''}
                onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                placeholder="08:30"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Acceso</label>
              <select
                value={editing.access || 'members'}
                onChange={(e) => setEditing({ ...editing, access: e.target.value as CourseAccess })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              >
                <option value="free">Gratuito / Público</option>
                <option value="members">Privado / Registrados</option>
              </select>
            </div>
            <div className="flex items-end gap-4 pb-2">
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={editing.active !== false}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                Activa
              </label>
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isDemo)}
                  onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
                />
                DEMO
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Descripción</label>
            <textarea
              rows={2}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Transcripción / resumen para el Asistente IA
            </label>
            <textarea
              rows={3}
              value={editing.transcript || ''}
              onChange={(e) => setEditing({ ...editing, transcript: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
            />
          </div>

          <p className="text-xs text-[#525D57]">
            Nota de almacenamiento: Para archivos de video subidos directamente desde computadora se requiere configurar Firebase Storage o alojar el video en YouTube/Vimeo y pegar aquí el enlace.
          </p>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer"
            >
              {saving ? 'Guardando...' : 'Guardar lección'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-[#E4E1D8] text-xs cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E4E1D8] overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E4E1D8] text-left text-xs text-[#525D57]">
              <th className="p-4 font-medium">#</th>
              <th className="p-4 font-medium">Lección</th>
              <th className="p-4 font-medium">Video</th>
              <th className="p-4 font-medium">Acceso</th>
              <th className="p-4 font-medium">Estado</th>
              <th className="p-4 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E1D8]">
            {courseLessons.map((lesson) => (
              <tr key={lesson.id} className="hover:bg-[#FAF9F6]">
                <td className="p-4 font-[family-name:var(--font-mono)] text-xs tabular-nums">
                  {lesson.order}
                </td>
                <td className="p-4">
                  <p className="font-medium text-[#141D19]">{lesson.title}</p>
                  <p className="text-xs text-[#525D57]">{lesson.duration || 'Sin duración'}</p>
                </td>
                <td className="p-4 text-xs text-[#525D57]">
                  {lesson.videoUrl ? lesson.videoType : 'Pendiente'}
                </td>
                <td className="p-4 text-xs text-[#525D57]">
                  {lesson.access === 'free' ? 'Libre' : 'Socios'}
                </td>
                <td className="p-4 text-xs text-[#525D57]">
                  {lesson.active ? 'Activa' : 'Oculta'}
                </td>
                <td className="p-4 text-right space-x-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing(lesson)}
                    className="text-xs font-medium text-[#1A4331] hover:underline cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(lesson.id)}
                    className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProductsTab() {
  const { products, refreshCatalog, showToast } = usePlatform();
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'products', editing.id), {
        ...editing,
        name: editing.name.slice(0, 160),
        description: editing.description.slice(0, 2000),
      });
      await refreshCatalog();
      setEditing(null);
      showToast('Producto actualizado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${editing.id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-[#E4E1D8] p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#525D57] mb-1">{p.category}</p>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-2">
                {p.name}
              </h3>
              <p className="text-xs text-[#525D57] mb-3 line-clamp-3">{p.description}</p>
              <p className="text-xs text-[#141D19]">Precio: {p.officialPrice || 'Pendiente'}</p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(p)}
              className="mt-4 w-full py-2 border border-[#1A4331] text-[#1A4331] text-xs font-medium hover:bg-[#1A4331] hover:text-white transition-colors cursor-pointer"
            >
              Editar producto
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#E4E1D8] p-6 space-y-4">
          <p className="text-sm font-semibold text-[#141D19]">Editando: {editing.name}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Nombre oficial</label>
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Precio oficial (cuando esté disponible)</label>
              <input
                value={editing.officialPrice || ''}
                onChange={(e) => setEditing({ ...editing, officialPrice: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">URL de fotografía</label>
            <input
              value={editing.imageUrl || ''}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Descripción general</label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Información nutricional oficial</label>
              <textarea
                rows={3}
                value={editing.nutritionalInfo || ''}
                onChange={(e) => setEditing({ ...editing, nutritionalInfo: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Ingredientes oficiales</label>
              <textarea
                rows={3}
                value={editing.ingredients || ''}
                onChange={(e) => setEditing({ ...editing, ingredients: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Forma de uso según indicaciones oficiales</label>
            <textarea
              rows={2}
              value={editing.usageInstructions || ''}
              onChange={(e) => setEditing({ ...editing, usageInstructions: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="px-5 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E4E1D8] text-xs cursor-pointer">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function TestimonialsTab() {
  const { testimonials, products, refreshCatalog, showToast } = usePlatform();
  const [form, setForm] = useState<Partial<Testimonial> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.authorName?.trim() || !form.quote?.trim()) return;
    const id = form.id || sanitizeId(`test-${Date.now()}`);
    try {
      await setDoc(doc(db, 'testimonials', id), {
        id,
        authorName: form.authorName.trim().slice(0, 120),
        role: (form.role || 'Cliente').slice(0, 120),
        location: (form.location || '').slice(0, 120),
        productId: form.productId || '',
        quote: form.quote.trim().slice(0, 1200),
        authorized: form.authorized !== false,
        isDemo: Boolean(form.isDemo),
        createdAt: serverTimestamp(),
      });
      await refreshCatalog();
      setForm(null);
      showToast('Testimonio guardado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `testimonials/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      await refreshCatalog();
      showToast('Testimonio eliminado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setForm({ authorized: true, isDemo: false, role: 'Cliente' })}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Agregar testimonio autorizado
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#E4E1D8] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Nombre completo" value={form.authorName || ''} onChange={(e) => setForm({ ...form, authorName: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
            <input placeholder="Rol (Cliente, Socio...)" value={form.role || ''} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
            <input placeholder="Ciudad y país" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          </div>
          <select value={form.productId || ''} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="w-full md:w-1/2 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]">
            <option value="">General de la comunidad</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <textarea required rows={3} placeholder="Experiencia personal autorizada (sin promesas médicas)" value={form.quote || ''} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <div className="flex items-center gap-6 text-xs">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.authorized !== false} onChange={(e) => setForm({ ...form, authorized: e.target.checked })} /> Autorizado para publicar</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(form.isDemo)} onChange={(e) => setForm({ ...form, isDemo: e.target.checked })} /> Marcar como DEMO</label>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">Guardar</button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#E4E1D8] text-xs cursor-pointer">Cancelar</button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#E4E1D8] bg-white border border-[#E4E1D8]">
        {testimonials.map((t) => (
          <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#525D57] mb-1">
                {t.authorName} · {t.role} · {t.authorized ? 'Autorizado' : 'Oculto'}
                {t.isDemo ? ' · DEMO' : ''}
              </p>
              <p className="text-sm text-[#141D19]">“{t.quote}”</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <button type="button" onClick={() => setForm(t)} className="text-xs text-[#1A4331] hover:underline cursor-pointer">Editar</button>
              <button type="button" onClick={() => handleDelete(t.id)} className="text-xs text-[#991B1B] hover:underline cursor-pointer">Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BrandContentTab() {
  const { siteContent, brandValues, firebaseUser, refreshCatalog, showToast } = usePlatform();
  const [sectionKey, setSectionKey] = useState<'hero' | 'story' | 'vision'>('hero');
  const current = siteContent[sectionKey];
  const [draftTitle, setDraftTitle] = useState(current?.title || '');
  const [draftSubtitle, setDraftSubtitle] = useState(current?.subtitle || '');
  const [draftBody, setDraftBody] = useState(current?.body || '');
  const [draftSecondary, setDraftSecondary] = useState(current?.secondaryBody || '');
  const [draftVideo, setDraftVideo] = useState(current?.videoUrl || '');
  const [newValTitle, setNewValTitle] = useState('');
  const [newValDesc, setNewValDesc] = useState('');

  const switchSection = (k: 'hero' | 'story' | 'vision') => {
    setSectionKey(k);
    const s = siteContent[k];
    setDraftTitle(s?.title || '');
    setDraftSubtitle(s?.subtitle || '');
    setDraftBody(s?.body || '');
    setDraftSecondary(s?.secondaryBody || '');
    setDraftVideo(s?.videoUrl || '');
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'siteContent', sectionKey), {
        id: sectionKey,
        title: draftTitle.slice(0, 200),
        subtitle: draftSubtitle.slice(0, 400),
        body: draftBody.slice(0, 6000),
        secondaryBody: draftSecondary.slice(0, 4000),
        mediaUrl: current?.mediaUrl || '',
        videoUrl: draftVideo.slice(0, 1000),
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser?.uid || 'admin',
      });
      await refreshCatalog();
      showToast('Sección de marca actualizada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `siteContent/${sectionKey}`);
    }
  };

  const handleAddValue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValTitle.trim()) return;
    const id = sanitizeId(`val-${Date.now()}`);
    try {
      const payload: BrandValue = {
        id,
        title: newValTitle.trim().slice(0, 100),
        description: newValDesc.trim().slice(0, 500),
        order: brandValues.length + 1,
        active: true,
      };
      await setDoc(doc(db, 'brandValues', id), payload);
      setNewValTitle('');
      setNewValDesc('');
      await refreshCatalog();
      showToast('Valor agregado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `brandValues/${id}`);
    }
  };

  const handleDeleteValue = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'brandValues', id));
      await refreshCatalog();
      showToast('Valor eliminado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `brandValues/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E4E1D8] p-6 space-y-4">
        <div className="flex gap-2 border-b border-[#E4E1D8] pb-3">
          {(['hero', 'story', 'vision'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => switchSection(k)}
              className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                sectionKey === k ? 'bg-[#1A4331] text-white' : 'text-[#525D57] border border-[#E4E1D8]'
              }`}
            >
              {k === 'hero' ? 'Inicio / Bienvenida' : k === 'story' ? 'Nuestra Historia' : 'Nuestra Visión'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSaveSection} className="space-y-4">
          <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Título principal" className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <input value={draftSubtitle} onChange={(e) => setDraftSubtitle(e.target.value)} placeholder="Subtítulo" className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <textarea rows={3} value={draftBody} onChange={(e) => setDraftBody(e.target.value)} placeholder="Texto principal" className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          {sectionKey !== 'hero' && (
            <textarea rows={2} value={draftSecondary} onChange={(e) => setDraftSecondary(e.target.value)} placeholder="Párrafo complementario o nota" className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          )}
          {sectionKey === 'hero' && (
            <input value={draftVideo} onChange={(e) => setDraftVideo(e.target.value)} placeholder="URL video de bienvenida (YouTube o MP4)" className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          )}
          <button type="submit" className="px-5 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">
            Guardar sección
          </button>
        </form>
      </div>

      <div className="bg-white border border-[#E4E1D8] p-6 space-y-4">
        <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          Valores y principios ({brandValues.length})
        </h3>
        <form onSubmit={handleAddValue} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input required value={newValTitle} onChange={(e) => setNewValTitle(e.target.value)} placeholder="Nuevo valor (ej. Empatía)" className="md:col-span-3 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <input value={newValDesc} onChange={(e) => setNewValDesc(e.target.value)} placeholder="Descripción breve" className="md:col-span-7 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <button type="submit" className="md:col-span-2 px-4 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">
            Agregar
          </button>
        </form>
        <div className="divide-y divide-[#E4E1D8] border-t border-[#E4E1D8]">
          {brandValues.map((v) => (
            <div key={v.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#141D19]">{v.title}</p>
                <p className="text-xs text-[#525D57]">{v.description}</p>
              </div>
              <button type="button" onClick={() => handleDeleteValue(v.id)} className="text-xs text-[#991B1B] cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KnowledgeAiTab({
  unanswered,
  onReloadUnanswered,
}: {
  unanswered: UnansweredQuestion[];
  onReloadUnanswered: () => Promise<void>;
}) {
  const { knowledgeBase, refreshCatalog, showToast } = usePlatform();
  const [form, setForm] = useState<Partial<KnowledgeEntry> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form?.question?.trim() || !form.answer?.trim()) return;
    const id = form.id || sanitizeId(`kb-${Date.now()}`);
    try {
      await setDoc(doc(db, 'knowledgeBase', id), {
        id,
        category: (form.category || 'General').slice(0, 80),
        audience: (form.audience || 'all') as KnowledgeAudience,
        question: form.question.trim().slice(0, 400),
        answer: form.answer.trim().slice(0, 3000),
        active: form.active !== false,
        updatedAt: serverTimestamp(),
      });
      await refreshCatalog();
      setForm(null);
      showToast('Entrada guardada en la base del asistente.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `knowledgeBase/${id}`);
    }
  };

  const handleResolve = async (uq: UnansweredQuestion) => {
    if (!uq.id) return;
    try {
      await updateDoc(doc(db, 'unansweredQuestions', uq.id), {
        question: uq.question,
        userRole: uq.userRole,
        status: 'resolved',
        createdAt: uq.createdAt,
      });
      await onReloadUnanswered();
      showToast('Marcada como revisada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `unansweredQuestions/${uq.id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center gap-4">
        <p className="text-xs text-[#525D57]">
          El Asistente Virtual responde únicamente con base en estas respuestas aprobadas, los productos y la Academia.
        </p>
        <button
          type="button"
          onClick={() => setForm({ category: 'Preguntas frecuentes', audience: 'all', active: true })}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A4331] text-white text-xs font-medium shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nueva respuesta aprobada
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="bg-white border border-[#E4E1D8] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Categoría" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
            <select value={form.audience || 'all'} onChange={(e) => setForm({ ...form, audience: e.target.value as KnowledgeAudience })} className="px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]">
              {Object.entries(AUDIENCE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <input required placeholder="Pregunta o tema" value={form.question || ''} onChange={(e) => setForm({ ...form, question: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <textarea required rows={3} placeholder="Respuesta oficial aprobada" value={form.answer || ''} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
          <div className="flex gap-3">
            <button type="submit" className="px-5 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">Guardar</button>
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#E4E1D8] text-xs cursor-pointer">Cancelar</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E4E1D8] divide-y divide-[#E4E1D8]">
        {knowledgeBase.map((entry) => (
          <div key={entry.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <p className="text-xs text-[#525D57] mb-1">
                {entry.category} · {AUDIENCE_LABELS[entry.audience]}
              </p>
              <p className="text-sm font-semibold text-[#141D19] mb-1">{entry.question}</p>
              <p className="text-xs text-[#525D57] leading-relaxed">{entry.answer}</p>
            </div>
            <button type="button" onClick={() => setForm(entry)} className="text-xs font-medium text-[#1A4331] hover:underline shrink-0 cursor-pointer">
              Editar
            </button>
          </div>
        ))}
      </div>

      {/* Unanswered Questions Queue */}
      <div className="bg-white border border-[#E4E1D8] p-6">
        <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-1">
          Preguntas que el asistente no pudo responder ({unanswered.filter((u) => u.status === 'pending').length})
        </h3>
        <p className="text-xs text-[#525D57] mb-4">
          Promueve cualquier pregunta pendiente a la base aprobada para mejorar la atención 24/7.
        </p>

        {unanswered.length === 0 ? (
          <p className="text-xs text-[#525D57] py-4">No hay preguntas pendientes registradas.</p>
        ) : (
          <div className="divide-y divide-[#E4E1D8]">
            {unanswered.map((uq) => (
              <div key={uq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[#141D19]">{uq.question}</p>
                  <p className="text-xs text-[#525D57]">
                    Perfil: {uq.userRole} · Estado: {uq.status === 'pending' ? 'Pendiente' : 'Resuelta'}
                  </p>
                </div>
                {uq.status === 'pending' && (
                  <div className="flex gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          category: 'Preguntas frecuentes',
                          audience: 'all',
                          question: uq.question,
                          answer: '',
                          active: true,
                        })
                      }
                      className="text-xs font-medium text-[#1A4331] hover:underline cursor-pointer"
                    >
                      Convertir en FAQ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolve(uq)}
                      className="inline-flex items-center gap-1 text-xs text-[#525D57] hover:text-[#141D19] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Marcar resuelta
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
