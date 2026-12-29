import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Circle, Lock, Play, Printer, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { extractYouTubeEmbedUrl } from '../data/initialSeed';
import type { Course, Lesson } from '../types/domain';

export function AcademyPage() {
  const {
    courses,
    lessons,
    userProgressMap,
    firebaseUser,
    userProfile,
    signInWithGoogle,
    toggleLessonComplete,
    navigate,
  } = usePlatform();

  const activeCourses = useMemo(
    () => courses.filter((c) => c.active).sort((a, b) => a.order - b.order),
    [courses],
  );
  const activeLessons = useMemo(
    () => lessons.filter((l) => l.active).sort((a, b) => a.order - b.order),
    [lessons],
  );

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    activeCourses[0]?.id || 'nivel-1',
  );
  const currentCourseLessons = useMemo(
    () => activeLessons.filter((l) => l.courseId === selectedCourseId),
    [activeLessons, selectedCourseId],
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    userProfile?.lastLessonId || activeLessons[0]?.id || 'n1-v1',
  );
  const [certificateCourse, setCertificateCourse] = useState<Course | null>(null);

  const selectedCourse =
    activeCourses.find((c) => c.id === selectedCourseId) || activeCourses[0];
  const selectedLesson: Lesson | undefined =
    activeLessons.find((l) => l.id === selectedLessonId) || currentCourseLessons[0];

  const totalCount = activeLessons.length;
  const completedCount = activeLessons.filter((l) => userProgressMap[l.id]).length;
  const overallPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const isLocked =
    selectedLesson?.access === 'members' && !firebaseUser;

  const embedUrl = extractYouTubeEmbedUrl(selectedLesson?.videoUrl);

  const handleResume = () => {
    const target =
      (userProfile?.lastLessonId &&
        activeLessons.find((l) => l.id === userProfile.lastLessonId)) ||
      activeLessons.find((l) => !userProgressMap[l.id]) ||
      activeLessons[0];
    if (target) {
      setSelectedCourseId(target.courseId);
      setSelectedLessonId(target.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 sm:py-16">
      {/* Academy Header & Overall Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E4E1D8] items-end">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-[#B59449] mb-2">
            Academia Digital · 5 niveles de formación
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-[#141D19] tracking-tight mb-3">
            Aprende a desarrollar y duplicar el negocio paso a paso
          </h1>
          <p className="text-sm sm:text-base text-[#525D57] leading-relaxed max-w-2xl">
            El Nivel 1 es de acceso libre para visitantes. Inicia sesión con Google para desbloquear los niveles 2 al 5, guardar exactamente dónde dejaste tu capacitación y obtener certificados al completar cada nivel.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E4E1D8] p-6">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <p className="text-xs font-medium text-[#525D57]">Tu progreso general</p>
            <p className="font-[family-name:var(--font-mono)] text-xl font-medium text-[#141D19] tabular-nums">
              {overallPercent}%
            </p>
          </div>
          <div className="w-full h-2 bg-[#E4E1D8] overflow-hidden mb-3">
            <div
              className="h-full bg-[#1A4331] transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-4 text-xs text-[#525D57]">
            <span className="tabular-nums">
              {completedCount} de {totalCount} lecciones completadas
            </span>
            {firebaseUser ? (
              <button
                type="button"
                onClick={handleResume}
                className="font-medium text-[#1A4331] hover:underline underline-offset-4 cursor-pointer"
              >
                Continuar donde lo dejé
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="font-medium text-[#1A4331] hover:underline underline-offset-4 cursor-pointer"
              >
                Guardar mi avance
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Level Selector Tabs */}
      <div className="flex overflow-x-auto gap-1 py-4 border-b border-[#E4E1D8] no-print">
        {activeCourses.map((course) => {
          const courseLessons = activeLessons.filter((l) => l.courseId === course.id);
          const done = courseLessons.filter((l) => userProgressMap[l.id]).length;
          const active = course.id === selectedCourseId;
          return (
            <button
              key={course.id}
              type="button"
              onClick={() => {
                setSelectedCourseId(course.id);
                const first = activeLessons.find((l) => l.courseId === course.id);
                if (first) setSelectedLessonId(first.id);
              }}
              className={`px-4 py-2.5 text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[#1A4331] text-white border-[#1A4331]'
                  : 'bg-white text-[#141D19] border-[#E4E1D8] hover:border-[#1A4331]'
              }`}
            >
              <span className="block text-xs font-medium">
                Nivel {course.level} · {done}/{courseLessons.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Player + Lesson Curriculum */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Video Stage */}
          <div className="border border-[#E4E1D8] bg-white overflow-hidden">
            {isLocked ? (
              <div className="aspect-video bg-[#121B17] text-white flex flex-col items-center justify-center p-8 text-center">
                <Lock className="w-8 h-8 text-[#C9AE6D] mb-4" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold mb-2">
                  Contenido reservado para usuarios registrados
                </h2>
                <p className="text-sm text-[#B8C1BC] max-w-md mb-6">
                  Inicia sesión con tu cuenta de Google para acceder a los niveles 2 al 5 y registrar tu progreso educativo personal.
                </p>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#2C5E47] transition-colors cursor-pointer"
                >
                  Iniciar sesión con Google
                </button>
              </div>
            ) : embedUrl ? (
              <div className="aspect-video bg-black">
                <iframe
                  src={embedUrl}
                  title={selectedLesson?.title || 'Lección'}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : selectedLesson?.videoType === 'external' && selectedLesson.videoUrl ? (
              <video
                key={selectedLesson.id}
                src={selectedLesson.videoUrl}
                poster={selectedLesson.thumbnailUrl || undefined}
                controls
                className="w-full aspect-video bg-black"
              />
            ) : (
              <div className="aspect-video bg-[#121B17] text-white flex flex-col items-center justify-center p-8 text-center">
                <Play className="w-10 h-10 text-[#C9AE6D] mb-4" />
                <p className="text-xs text-[#C9AE6D] mb-2">
                  {selectedCourse?.title} · Lección {selectedLesson?.order || 1}
                  {selectedLesson?.isDemo ? ' · Estructura DEMO' : ''}
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold mb-3 max-w-xl">
                  {selectedLesson?.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#B8C1BC] max-w-md leading-relaxed">
                  El video oficial de esta lección está pendiente de carga. Félix o Maritza pueden añadir el enlace de YouTube o URL de video desde el Panel Administrativo → Cursos y Videos.
                </p>
              </div>
            )}

            {selectedLesson && (
              <div className="p-6 sm:p-8 border-t border-[#E4E1D8]">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs text-[#525D57] mb-1">
                      {selectedCourse?.title} · Duración estimada: {selectedLesson.duration || 'Por definir'} ·{' '}
                      {selectedLesson.access === 'free' ? 'Acceso libre' : 'Acceso registrado'}
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#141D19]">
                      {selectedLesson.title}
                    </h2>
                  </div>

                  {!isLocked && (
                    <button
                      type="button"
                      onClick={() =>
                        toggleLessonComplete(
                          selectedLesson.courseId,
                          selectedLesson.id,
                          !userProgressMap[selectedLesson.id],
                        )
                      }
                      className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        userProgressMap[selectedLesson.id]
                          ? 'bg-[#F3F1EB] text-[#1A4331] border border-[#1A4331]'
                          : 'bg-[#1A4331] text-white hover:bg-[#123023]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {userProgressMap[selectedLesson.id]
                        ? 'Completada'
                        : 'Marcar como completada'}
                    </button>
                  )}
                </div>

                <p className="text-sm text-[#525D57] leading-relaxed mb-6">
                  {selectedLesson.description}
                </p>

                {selectedLesson.transcript && (
                  <div className="pt-5 border-t border-[#E4E1D8]">
                    <p className="text-xs font-semibold text-[#141D19] mb-2">
                      Resumen o transcripción
                    </p>
                    <p className="text-xs text-[#525D57] leading-relaxed whitespace-pre-line">
                      {selectedLesson.transcript}
                    </p>
                  </div>
                )}

                <div className="pt-5 border-t border-[#E4E1D8] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => navigate('assistant')}
                    className="text-[#1A4331] font-medium hover:underline underline-offset-4 cursor-pointer"
                  >
                    ¿Tienes dudas sobre esta lección? Pregúntale al Asistente Virtual
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('office')}
                    className="text-[#525D57] hover:text-[#141D19] underline underline-offset-4 cursor-pointer"
                  >
                    Ver mi progreso en Mi Oficina
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Curriculum Sidebar */}
        <aside className="lg:col-span-4 border border-[#E4E1D8] bg-white">
          <div className="p-5 border-b border-[#E4E1D8]">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-1">
              {selectedCourse?.title}
            </h3>
            <p className="text-xs text-[#525D57] leading-relaxed">
              {selectedCourse?.description}
            </p>

            {selectedCourse &&
              currentCourseLessons.length > 0 &&
              currentCourseLessons.every((l) => userProgressMap[l.id]) && (
                <button
                  type="button"
                  onClick={() => setCertificateCourse(selectedCourse)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B59449] text-white text-xs font-medium hover:bg-[#9C7F3B] transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  Ver certificado de finalización
                </button>
              )}
          </div>

          <div className="divide-y divide-[#E4E1D8]">
            {currentCourseLessons.map((lesson, idx) => {
              const isSelected = lesson.id === selectedLesson?.id;
              const done = Boolean(userProgressMap[lesson.id]);
              const locked = lesson.access === 'members' && !firebaseUser;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F3F1EB]' : 'hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1A4331]" />
                    ) : locked ? (
                      <Lock className="w-4 h-4 text-[#8B948F]" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#8B948F]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#525D57] mb-0.5 tabular-nums">
                      Video {idx + 1} · {lesson.duration || 'Pendiente'}
                    </p>
                    <p
                      className={`text-sm leading-snug ${
                        isSelected
                          ? 'font-semibold text-[#1A4331]'
                          : 'font-medium text-[#141D19]'
                      }`}
                    >
                      {lesson.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Printable Certificate Modal */}
      {certificateCourse && (
        <div
          className="fixed inset-0 z-50 bg-[#121B17]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border-2 border-[#B59449] max-w-2xl w-full p-8 sm:p-12 text-center relative">
            <button
              type="button"
              onClick={() => setCertificateCourse(null)}
              className="absolute top-4 right-4 p-2 text-[#525D57] hover:text-[#141D19] no-print cursor-pointer"
              aria-label="Cerrar certificado"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-xs font-medium text-[#B59449] tracking-widest mb-4">
              Félix Vélez Nutrición y Bienestar
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] mb-4">
              Constancia de Finalización
            </h2>
            <p className="text-sm text-[#525D57] mb-6">
              Se otorga el presente reconocimiento educativo a:
            </p>
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#1A4331] border-b border-[#E4E1D8] pb-3 mb-6">
              {userProfile?.displayName || firebaseUser?.displayName || 'Participante'}
            </p>
            <p className="text-sm text-[#525D57] mb-8">
              Por completar satisfactoriamente las lecciones de <strong>{certificateCourse.title}</strong> en la Academia Digital.
            </p>
            <p className="text-xs text-[#525D57] mb-8">
              Emitido el {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <div className="flex justify-center gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimir / Guardar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
