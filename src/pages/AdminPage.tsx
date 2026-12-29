import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../lib/firebase';
import { usePlatform } from '../context/PlatformContext';
import {
  CLASSIFICATION_LABELS,
  ROLE_LABELS,
  type AdminGrant,
  type AutomationEvent,
  type IntegrationStatus,
  type Lead,
  type ProspectClassification,
  type UnansweredQuestion,
  type UserProfile,
  type UserRole,
} from '../types/domain';
import {
  BrandContentTab,
  CoursesLessonsTab,
  KnowledgeAiTab,
  ProductsTab,
  TestimonialsTab,
} from '../components/admin/AdminCatalogTabs';

type AdminTab =
  | 'overview'
  | 'users'
  | 'academy'
  | 'products'
  | 'testimonials'
  | 'brand'
  | 'ai'
  | 'automations'
  | 'admins';

const SIDEBAR_ITEMS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Resumen y métricas' },
  { id: 'users', label: 'Usuarios y prospectos' },
  { id: 'academy', label: 'Cursos y videos' },
  { id: 'products', label: 'Productos' },
  { id: 'testimonials', label: 'Testimonios' },
  { id: 'brand', label: 'Contenido de marca' },
  { id: 'ai', label: 'Asistente IA' },
  { id: 'automations', label: 'Automatizaciones' },
  { id: 'admins', label: 'Administradores' },
];

export function AdminPage() {
  const {
    authReady,
    firebaseUser,
    isAdmin,
    isSuperAdmin,
    signInWithGoogle,
    courses,
    lessons,
    seedInitialCatalog,
    showToast,
  } = usePlatform();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [leadsList, setLeadsList] = useState<Lead[]>([]);
  const [automations, setAutomations] = useState<AutomationEvent[]>([]);
  const [unanswered, setUnanswered] = useState<UnansweredQuestion[]>([]);
  const [adminsList, setAdminsList] = useState<AdminGrant[]>([]);
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [seeding, setSeeding] = useState(false);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const loadAdminCollections = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [uSnap, lSnap, aSnap, uqSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'leads'), limit(100))),
        getDocs(query(collection(db, 'automations'), limit(60))),
        getDocs(query(collection(db, 'unansweredQuestions'), limit(60))),
      ]);
      setUsersList(uSnap.docs.map((d) => d.data() as UserProfile));
      setLeadsList(lSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Lead) })));
      setAutomations(aSnap.docs.map((d) => ({ id: d.id, ...(d.data() as AutomationEvent) })));
      setUnanswered(uqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as UnansweredQuestion) })));

      if (isSuperAdmin) {
        const adSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
        setAdminsList(adSnap.docs.map((d) => d.data() as AdminGrant));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_collections');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, isSuperAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminCollections();
      fetch('/api/integrations/status')
        .then((r) => r.json())
        .then((data) => setIntegrationStatus(data))
        .catch(() => setIntegrationStatus(null));
    }
  }, [authReady, isAdmin, loadAdminCollections]);

  const kpis = useMemo(() => {
    const prospectsCount =
      leadsList.filter((l) => l.category === 'nuevo_prospecto' || l.category === 'prospecto_interesado').length +
      usersList.filter((u) => u.classification === 'nuevo_prospecto' || u.classification === 'prospecto_interesado').length;
    const clientsCount =
      leadsList.filter((l) => l.category === 'cliente').length +
      usersList.filter((u) => u.classification === 'cliente').length;
    const partnersCount = usersList.filter(
      (u) => u.classification === 'socio_en_formacion' || u.classification === 'socio_activo',
    ).length;
    const avgProgress =
      usersList.length > 0
        ? Math.round(usersList.reduce((acc, u) => acc + (u.progressPercent || 0), 0) / usersList.length)
        : 0;
    return {
      totalUsers: usersList.length,
      totalLeads: leadsList.length,
      prospectsCount,
      clientsCount,
      partnersCount,
      activeCourses: courses.filter((c) => c.active).length,
      totalVideos: lessons.filter((l) => l.active).length,
      inTraining: usersList.filter((u) => (u.completedLessonsCount || 0) > 0).length,
      avgProgress,
    };
  }, [courses, leadsList, lessons, usersList]);

  const chartData = useMemo(
    () => [
      { label: 'Nuevos prospectos', total: leadsList.filter((l) => l.category === 'nuevo_prospecto').length + usersList.filter((u) => u.classification === 'nuevo_prospecto').length },
      { label: 'Interesados', total: leadsList.filter((l) => l.category === 'prospecto_interesado').length + usersList.filter((u) => u.classification === 'prospecto_interesado').length },
      { label: 'Clientes', total: kpis.clientsCount },
      { label: 'En formación', total: usersList.filter((u) => u.classification === 'socio_en_formacion').length },
      { label: 'Socios activos', total: usersList.filter((u) => u.classification === 'socio_activo').length },
    ],
    [kpis.clientsCount, leadsList, usersList],
  );

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-sm text-[#525D57]">
        Verificando permisos administrativos...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <p className="text-xs font-medium text-[#B59449] mb-2">Acceso restringido</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold mb-4">
          Panel Administrativo Privado
        </h1>
        <p className="text-sm text-[#525D57] mb-8">
          Inicia sesión con una cuenta autorizada de Félix Vélez o Maritza para administrar contenidos, usuarios, academia y estadísticas.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium cursor-pointer"
        >
          Iniciar sesión con Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <p className="text-xs font-medium text-[#991B1B] mb-2">Permisos insuficientes</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold mb-4">
          Esta sección es exclusiva para administradores
        </h1>
        <p className="text-sm text-[#525D57] mb-4">
          Tu cuenta actual ({firebaseUser.email}) no posee permisos administrativos. Si eres parte del equipo directivo, comparte tu UID con el Superadministrador:
        </p>
        <p className="font-[family-name:var(--font-mono)] text-xs bg-white border border-[#E4E1D8] inline-block px-4 py-2">
          {firebaseUser.uid}
        </p>
      </div>
    );
  }

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedInitialCatalog();
      if (res.alreadySeeded) {
        showToast('El catálogo inicial ya fue cargado previamente.');
      }
      await loadAdminCollections();
    } catch {
      showToast('No se pudo inicializar el catálogo.');
    } finally {
      setSeeding(false);
    }
  };

  const handleLeadCategory = async (lead: Lead, category: ProspectClassification) => {
    if (!lead.id) return;
    try {
      await updateDoc(doc(db, 'leads', lead.id), {
        category,
        updatedAt: serverTimestamp(),
      });
      setLeadsList((prev) => prev.map((l) => (l.id === lead.id ? { ...l, category } : l)));
      showToast('Categoría actualizada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `leads/${lead.id}`);
    }
  };

  const handleUserUpdate = async (
    u: UserProfile,
    patch: { classification?: ProspectClassification; role?: UserRole; active?: boolean },
  ) => {
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      setUsersList((prev) => prev.map((item) => (item.uid === u.uid ? { ...item, ...patch } : item)));
      showToast('Usuario actualizado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${u.uid}`);
    }
  };

  const handleGrantAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !newAdminUid.trim() || !newAdminName.trim()) return;
    const uid = sanitizeId(newAdminUid.trim());
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        displayName: newAdminName.trim().slice(0, 140),
        role: 'admin',
        grantedAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminName('');
      await loadAdminCollections();
      showToast('Permiso de administrador otorgado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
    }
  };

  const filteredLeads = leadsList.filter((l) => {
    const matchCat = filterCat === 'all' || l.category === filterCat;
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q ||
      `${l.firstName} ${l.lastName} ${l.email} ${l.city} ${l.country}`.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const filteredUsers = usersList.filter((u) => {
    const matchCat = filterCat === 'all' || u.classification === filterCat;
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q || `${u.displayName} ${u.referralCode} ${u.city || ''}`.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 lg:sticky lg:top-[84px] bg-white border border-[#E4E1D8]">
          <div className="p-4 border-b border-[#E4E1D8]">
            <p className="text-xs font-medium text-[#B59449]">Panel privado</p>
            <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#141D19]">
              Administración
            </p>
          </div>
          <nav className="p-2 flex lg:flex-col overflow-x-auto gap-1">
            {SIDEBAR_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`text-left px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[#1A4331] text-white'
                    : 'text-[#525D57] hover:bg-[#F3F1EB] hover:text-[#141D19]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E4E1D8]">
            <div>
              <p className="text-xs text-[#525D57]">
                Administración / {SIDEBAR_ITEMS.find((s) => s.id === tab)?.label}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#141D19]">
                {SIDEBAR_ITEMS.find((s) => s.id === tab)?.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="px-4 py-2 border border-[#1A4331] text-[#1A4331] text-xs font-medium hover:bg-[#1A4331] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {seeding ? 'Cargando...' : 'Cargar catálogo inicial en Firestore'}
            </button>
          </div>

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 border border-[#E4E1D8] bg-white divide-x divide-y divide-[#E4E1D8]">
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Usuarios registrados</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-medium tabular-nums mt-1">{kpis.totalUsers}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Prospectos (formularios)</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-medium tabular-nums mt-1">{kpis.totalLeads}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Clientes / Socios</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-medium tabular-nums mt-1">{kpis.clientsCount} / {kpis.partnersCount}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Finalización promedio</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-medium tabular-nums mt-1">{kpis.avgProgress}%</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Cursos activos</p>
                  <p className="font-[family-name:var(--font-mono)] text-2xl font-medium tabular-nums mt-1">{kpis.activeCourses}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Videos en Academia</p>
                  <p className="font-[family-name:var(--font-mono)] text-2xl font-medium tabular-nums mt-1">{kpis.totalVideos}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">En capacitación</p>
                  <p className="font-[family-name:var(--font-mono)] text-2xl font-medium tabular-nums mt-1">{kpis.inTraining}</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#525D57]">Dudas IA pendientes</p>
                  <p className="font-[family-name:var(--font-mono)] text-2xl font-medium tabular-nums mt-1">{unanswered.filter((u) => u.status === 'pending').length}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-[#E4E1D8] p-6">
                  <h2 className="text-sm font-semibold text-[#141D19] mb-4">
                    Distribución real por clasificación
                  </h2>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#525D57' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#525D57' }} />
                        <Tooltip />
                        <Bar dataKey="total" fill="#1A4331" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-[#E4E1D8] p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-[#141D19]">
                    Estado real de integraciones externas
                  </h2>
                  <div className="divide-y divide-[#E4E1D8] text-xs">
                    <div className="py-3 flex justify-between gap-2">
                      <span className="text-[#525D57]">Firebase Firestore y Auth</span>
                      <span className="font-medium text-[#1A4331]">Conectado</span>
                    </div>
                    <div className="py-3 flex justify-between gap-2">
                      <span className="text-[#525D57]">Asistente IA (Gemini API)</span>
                      <span className="font-medium text-[#141D19]">
                        {integrationStatus?.geminiConfigured ? 'Configurado' : 'Pendiente'}
                      </span>
                    </div>
                    <div className="py-3 flex justify-between gap-2">
                      <span className="text-[#525D57]">Proveedor de correo automático</span>
                      <span className="font-medium text-[#9C6B19]">
                        {integrationStatus?.emailProviderConfigured ? 'Conectado' : 'Pendiente de configuración'}
                      </span>
                    </div>
                    <div className="py-3 flex justify-between gap-2">
                      <span className="text-[#525D57]">WhatsApp Business API</span>
                      <span className="font-medium text-[#9C6B19]">
                        {integrationStatus?.whatsappProviderConfigured ? 'Conectado' : 'Pendiente de configuración'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#525D57] leading-relaxed">
                    No se simulan envíos externos de mensajes ni métricas falsas de visitantes. Los conteos reflejan únicamente documentos reales en Firestore.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nombre, correo, país o código..."
                  className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#E4E1D8]"
                />
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="px-3.5 py-2 text-sm bg-white border border-[#E4E1D8]"
                >
                  <option value="all">Todas las categorías</option>
                  {Object.entries(CLASSIFICATION_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="bg-white border border-[#E4E1D8] overflow-x-auto">
                <div className="p-4 border-b border-[#E4E1D8]">
                  <h2 className="text-sm font-semibold">Prospectos del formulario ({filteredLeads.length})</h2>
                </div>
                {loadingData ? (
                  <p className="p-6 text-xs text-[#525D57]">Cargando...</p>
                ) : filteredLeads.length === 0 ? (
                  <p className="p-6 text-xs text-[#525D57]">No hay prospectos registrados que coincidan con el filtro.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#E4E1D8] text-left text-xs text-[#525D57]">
                        <th className="p-3 font-medium">Nombre</th>
                        <th className="p-3 font-medium">Contacto</th>
                        <th className="p-3 font-medium">Interés</th>
                        <th className="p-3 font-medium">Invitó</th>
                        <th className="p-3 font-medium">Categoría</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E1D8]">
                      {filteredLeads.map((l) => (
                        <tr key={l.id}>
                          <td className="p-3">
                            <p className="font-medium">{l.firstName} {l.lastName}</p>
                            <p className="text-xs text-[#525D57]">{l.city}, {l.country}</p>
                          </td>
                          <td className="p-3 text-xs text-[#525D57]">
                            <p>{l.email}</p>
                            <p>{l.phone}</p>
                          </td>
                          <td className="p-3 text-xs text-[#525D57]">{l.interest}</td>
                          <td className="p-3 text-xs text-[#525D57]">{l.referrerName || 'Directo'}</td>
                          <td className="p-3">
                            <select
                              value={l.category}
                              onChange={(e) => handleLeadCategory(l, e.target.value as ProspectClassification)}
                              className="px-2 py-1 text-xs bg-[#FAF9F6] border border-[#E4E1D8]"
                            >
                              {Object.entries(CLASSIFICATION_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>{label}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="bg-white border border-[#E4E1D8] overflow-x-auto">
                <div className="p-4 border-b border-[#E4E1D8]">
                  <h2 className="text-sm font-semibold">Usuarios con cuenta ({filteredUsers.length})</h2>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E1D8] text-left text-xs text-[#525D57]">
                      <th className="p-3 font-medium">Usuario</th>
                      <th className="p-3 font-medium">Código</th>
                      <th className="p-3 font-medium">Rol</th>
                      <th className="p-3 font-medium">Clasificación</th>
                      <th className="p-3 font-medium text-right">Avance</th>
                      <th className="p-3 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1D8]">
                    {filteredUsers.map((u) => (
                      <tr key={u.uid}>
                        <td className="p-3">
                          <p className="font-medium">{u.displayName}</p>
                          <p className="text-xs text-[#525D57]">Ref: {u.referredByCode || 'Directo'}</p>
                        </td>
                        <td className="p-3 font-[family-name:var(--font-mono)] text-xs">{u.referralCode}</td>
                        <td className="p-3">
                          <select
                            disabled={u.role === 'superadmin'}
                            value={u.role}
                            onChange={(e) => handleUserUpdate(u, { role: e.target.value as UserRole })}
                            className="px-2 py-1 text-xs bg-[#FAF9F6] border border-[#E4E1D8]"
                          >
                            {Object.entries(ROLE_LABELS).map(([k, label]) => (
                              <option key={k} value={k}>{label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3">
                          <select
                            value={u.classification}
                            onChange={(e) =>
                              handleUserUpdate(u, {
                                classification: e.target.value as ProspectClassification,
                              })
                            }
                            className="px-2 py-1 text-xs bg-[#FAF9F6] border border-[#E4E1D8]"
                          >
                            {Object.entries(CLASSIFICATION_LABELS).map(([k, label]) => (
                              <option key={k} value={k}>{label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3 text-right font-[family-name:var(--font-mono)] text-xs tabular-nums">
                          {u.progressPercent}%
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            disabled={u.role === 'superadmin'}
                            onClick={() => handleUserUpdate(u, { active: !u.active })}
                            className="text-xs font-medium text-[#1A4331] hover:underline disabled:opacity-50 cursor-pointer"
                          >
                            {u.active ? 'Activo' : 'Inactivo'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'academy' && <CoursesLessonsTab />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'testimonials' && <TestimonialsTab />}
          {tab === 'brand' && <BrandContentTab />}
          {tab === 'ai' && (
            <KnowledgeAiTab
              unanswered={unanswered}
              onReloadUnanswered={loadAdminCollections}
            />
          )}

          {tab === 'automations' && (
            <div className="bg-white border border-[#E4E1D8]">
              <div className="p-5 border-b border-[#E4E1D8]">
                <h2 className="text-sm font-semibold mb-1">Cola de automatizaciones y seguimiento</h2>
                <p className="text-xs text-[#525D57]">
                  Los eventos se registran realmente en Firestore. El envío externo automático por correo o WhatsApp Business queda en estado pendiente hasta configurar credenciales reales en el servidor.
                </p>
              </div>
              {automations.length === 0 ? (
                <p className="p-6 text-xs text-[#525D57]">Sin eventos registrados aún.</p>
              ) : (
                <div className="divide-y divide-[#E4E1D8]">
                  {automations.map((ev) => (
                    <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#525D57]">
                          {ev.eventType} · Canal: {ev.channel} · Estado: {ev.status}
                        </p>
                        <p className="text-sm font-medium text-[#141D19]">{ev.targetName}</p>
                        <p className="text-xs text-[#525D57]">{ev.summary}</p>
                      </div>
                      {ev.status !== 'reviewed' && ev.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            await updateDoc(doc(db, 'automations', ev.id!), { status: 'reviewed' });
                            await loadAdminCollections();
                            showToast('Evento marcado como revisado.');
                          }}
                          className="text-xs font-medium text-[#1A4331] hover:underline shrink-0 cursor-pointer"
                        >
                          Marcar revisado
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'admins' && (
            <div className="bg-white border border-[#E4E1D8] p-6 space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold mb-1">
                  Control de administradores (Félix y Maritza)
                </h2>
                <p className="text-xs text-[#525D57]">
                  Solo el Superadministrador puede otorgar o revocar permisos de administración mediante el UID de Google Auth.
                </p>
              </div>

              {isSuperAdmin ? (
                <form onSubmit={handleGrantAdmin} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <input required value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} placeholder="UID de Firebase del usuario" className="md:col-span-5 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
                  <input required value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="Nombre (ej. Maritza)" className="md:col-span-5 px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E1D8]" />
                  <button type="submit" className="md:col-span-2 px-4 py-2 bg-[#1A4331] text-white text-xs font-medium cursor-pointer">
                    Otorgar acceso
                  </button>
                </form>
              ) : (
                <p className="text-xs text-[#525D57]">Tu cuenta tiene rol de Administrador. Solo el Superadministrador puede modificar esta lista.</p>
              )}

              <div className="divide-y divide-[#E4E1D8] border-t border-[#E4E1D8]">
                {adminsList.map((a) => (
                  <div key={a.uid} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium">{a.displayName}</p>
                      <p className="font-[family-name:var(--font-mono)] text-xs text-[#525D57]">{a.uid}</p>
                    </div>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDoc(doc(db, 'admins', a.uid));
                          await loadAdminCollections();
                          showToast('Permiso revocado.');
                        }}
                        className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                      >
                        Revocar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
