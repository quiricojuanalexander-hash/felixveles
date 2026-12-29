import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, Copy, LogOut, Share2 } from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { usePlatform } from '../context/PlatformContext';
import {
  CLASSIFICATION_LABELS,
  ROLE_LABELS,
  type Invitation,
} from '../types/domain';

export function OfficePage() {
  const {
    firebaseUser,
    userProfile,
    privateContact,
    authReady,
    signInWithGoogle,
    logout,
    isAdmin,
    courses,
    lessons,
    userProgressMap,
    updateOwnProfile,
    navigate,
    showToast,
  } = usePlatform();

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [invLoading, setInvLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [country, setCountry] = useState(userProfile?.country || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [phone, setPhone] = useState(privateContact?.phone || '');
  const [interest, setInterest] = useState(userProfile?.interest || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(userProfile?.displayName || '');
    setCountry(userProfile?.country || '');
    setCity(userProfile?.city || '');
    setInterest(userProfile?.interest || '');
  }, [userProfile]);

  useEffect(() => {
    setPhone(privateContact?.phone || '');
  }, [privateContact]);

  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!authReady || !uid) return;
    let cancelled = false;
    setInvLoading(true);
    (async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, 'invitations'),
            where('referrerUid', '==', uid),
            limit(50),
          ),
        );
        if (!cancelled) {
          setInvitations(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Invitation) })),
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'invitations');
      } finally {
        if (!cancelled) setInvLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser?.uid]);

  const activeCourses = useMemo(
    () => courses.filter((c) => c.active).sort((a, b) => a.order - b.order),
    [courses],
  );
  const activeLessons = useMemo(
    () => lessons.filter((l) => l.active),
    [lessons],
  );

  const completedTotal = activeLessons.filter((l) => userProgressMap[l.id]).length;
  const overallPercent =
    activeLessons.length > 0
      ? Math.round((completedTotal / activeLessons.length) * 100)
      : 0;

  const earnedCertificates = activeCourses.filter((c) => {
    const cl = activeLessons.filter((l) => l.courseId === c.id);
    return cl.length > 0 && cl.every((l) => userProgressMap[l.id]);
  });

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-sm text-[#525D57]">
        Verificando tu sesión...
      </div>
    );
  }

  if (!firebaseUser || !userProfile) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-xs font-medium text-[#B59449] mb-2">Mi Oficina Digital</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] mb-4">
          Accede a tu espacio personal de formación y duplicación
        </h1>
        <p className="text-sm text-[#525D57] leading-relaxed mb-8">
          Inicia sesión con Google para obtener tu enlace personal de invitación, guardar tu progreso en los 5 niveles de la Academia Digital y consultar las personas que ingresaron con tu enlace.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] cursor-pointer"
        >
          Iniciar sesión con Google
        </button>
      </div>
    );
  }

  const inviteUrl = `${window.location.origin}/invitacion/${userProfile.referralCode}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Te invito a conocer Félix Vélez Nutrición y Bienestar. Aquí puedes ver la presentación y comenzar tu recorrido: ${inviteUrl}`,
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      showToast('Enlace personal copiado.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('No se pudo copiar automáticamente; selecciona el texto.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOwnProfile({
        displayName,
        country,
        city,
        interest,
        phone,
      });
    } finally {
      setSaving(false);
    }
  };

  const stats = {
    total: invitations.length,
    prospects: invitations.filter(
      (i) => i.classification === 'nuevo_prospecto' || i.classification === 'prospecto_interesado',
    ).length,
    clients: invitations.filter((i) => i.classification === 'cliente').length,
    partners: invitations.filter(
      (i) => i.classification === 'socio_en_formacion' || i.classification === 'socio_activo',
    ).length,
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 sm:py-16 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E1D8]">
        <div>
          <p className="text-xs font-medium text-[#B59449] mb-2">
            {ROLE_LABELS[userProfile.role]} · {CLASSIFICATION_LABELS[userProfile.classification]}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-[#141D19]">
            Hola, {userProfile.displayName}
          </h1>
          <p className="text-sm text-[#525D57] mt-2">
            Gestiona tu enlace personal de duplicación, revisa tu progreso educativo y da seguimiento a tus invitados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-4 py-2.5 bg-[#121B17] text-white text-xs font-medium hover:bg-[#1A4331] cursor-pointer"
            >
              Panel Administrativo
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E4E1D8] bg-white text-xs font-medium text-[#525D57] hover:text-[#141D19] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Duplication Link Card */}
      <section className="bg-[#1A4331] text-white p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#C9AE6D] mb-2">
              Sistema de duplicación
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold mb-2">
              Tu enlace personal de invitación
            </h2>
            <p className="text-sm text-[#E9E7DF]/85 leading-relaxed">
              Cuando alguien entra mediante este enlace, la plataforma reconoce automáticamente que tú lo invitaste y guarda su avance de manera segura en tu panel privado.
            </p>
          </div>
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-[#123023] border border-white/15 px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-white break-all">
              {inviteUrl}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#141D19] text-xs font-medium hover:bg-[#FAF9F6] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar enlace'}
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/30 text-white text-xs font-medium hover:bg-white/10"
              >
                <Share2 className="w-3.5 h-3.5" />
                Compartir por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Referral KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E4E1D8] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1D8]">
        <div className="p-6">
          <p className="text-xs text-[#525D57] mb-1">Personas invitadas</p>
          <p className="font-[family-name:var(--font-mono)] text-3xl font-medium text-[#141D19] tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-[#525D57] mb-1">Prospectos registrados</p>
          <p className="font-[family-name:var(--font-mono)] text-3xl font-medium text-[#141D19] tabular-nums">
            {stats.prospects}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-[#525D57] mb-1">Clientes asociados</p>
          <p className="font-[family-name:var(--font-mono)] text-3xl font-medium text-[#141D19] tabular-nums">
            {stats.clients}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-[#525D57] mb-1">Socios incorporados</p>
          <p className="font-[family-name:var(--font-mono)] text-3xl font-medium text-[#141D19] tabular-nums">
            {stats.partners}
          </p>
        </div>
      </div>

      {/* Academy Progress + Invitations Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 border border-[#E4E1D8] bg-white p-6 space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19]">
              Tu avance en la Academia
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-lg font-medium text-[#1A4331] tabular-nums">
              {overallPercent}%
            </span>
          </div>

          <div className="space-y-4">
            {activeCourses.map((course) => {
              const cl = activeLessons.filter((l) => l.courseId === course.id);
              const done = cl.filter((l) => userProgressMap[l.id]).length;
              const pct = cl.length > 0 ? Math.round((done / cl.length) * 100) : 0;
              return (
                <div key={course.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#141D19]">{course.title}</span>
                    <span className="font-[family-name:var(--font-mono)] text-[#525D57] tabular-nums">
                      {done}/{cl.length}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#E4E1D8]">
                    <div className="h-full bg-[#1A4331]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => navigate('academy')}
            className="w-full py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] cursor-pointer"
          >
            Continuar mi capacitación
          </button>

          {earnedCertificates.length > 0 && (
            <div className="pt-4 border-t border-[#E4E1D8]">
              <p className="text-xs font-semibold text-[#141D19] mb-2">
                Certificados obtenidos
              </p>
              <div className="space-y-2">
                {earnedCertificates.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-2 text-xs text-[#1A4331]"
                  >
                    <Award className="w-4 h-4 shrink-0" />
                    <span>{c.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 border border-[#E4E1D8] bg-white p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-1">
            Seguimiento de mis invitados
          </h2>
          <p className="text-xs text-[#525D57] mb-5">
            Solo se muestran registros vinculados a tu enlace personal, respetando la privacidad de otros socios.
          </p>

          {invLoading ? (
            <p className="text-sm text-[#525D57] py-6">Cargando invitados...</p>
          ) : invitations.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-[#E4E1D8]">
              <p className="text-sm text-[#141D19] font-medium mb-1">
                Aún no tienes invitados registrados
              </p>
              <p className="text-xs text-[#525D57] max-w-sm mx-auto">
                Comparte tu enlace personal para que tus contactos conozcan la plataforma y queden asociados automáticamente a tu perfil.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E1D8] text-left text-xs text-[#525D57]">
                    <th className="pb-3 font-medium">Nombre</th>
                    <th className="pb-3 font-medium">Categoría</th>
                    <th className="pb-3 font-medium">Origen</th>
                    <th className="pb-3 font-medium text-right">Avance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {invitations.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 font-medium text-[#141D19]">
                        {inv.inviteeName}
                      </td>
                      <td className="py-3 text-xs text-[#525D57]">
                        {CLASSIFICATION_LABELS[inv.classification]}
                      </td>
                      <td className="py-3 text-xs text-[#525D57]">{inv.source}</td>
                      <td className="py-3 text-right font-[family-name:var(--font-mono)] text-xs tabular-nums">
                        {inv.progressPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Personal Profile Form */}
      <section className="border border-[#E4E1D8] bg-white p-6 sm:p-8 max-w-3xl">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-1">
          Datos de mi perfil
        </h2>
        <p className="text-xs text-[#525D57] mb-6">
          Tu correo y teléfono permanecen aislados en una subcolección privada accesible únicamente por ti y la administración.
        </p>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#141D19] mb-1.5">
                Nombre público
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#141D19] mb-1.5">
                Correo (solo lectura)
              </label>
              <input
                type="text"
                readOnly
                value={privateContact?.email || firebaseUser.email || ''}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F3F1EB] border border-[#E4E1D8] text-[#525D57]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#141D19] mb-1.5">País</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#141D19] mb-1.5">Ciudad</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#141D19] mb-1.5">Teléfono</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141D19] mb-1.5">
              Objetivo o interés principal
            </label>
            <input
              type="text"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              placeholder="Ej. Aprender a prospectar, conocer los productos..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E4E1D8] focus:border-[#1A4331] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </section>
    </div>
  );
}
