import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  slugifyReferralCode,
  testConnection,
} from '../lib/firebase';
import {
  DEFAULT_COURSES,
  DEFAULT_KNOWLEDGE_BASE,
  DEFAULT_LESSONS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VALUES,
} from '../data/initialSeed';
import {
  SUPERADMIN_EMAIL,
  type AppRoute,
  type BrandValue,
  type Course,
  type KnowledgeEntry,
  type Lead,
  type Lesson,
  type Product,
  type ReferralDirectoryEntry,
  type SiteContent,
  type Testimonial,
  type UserPrivateContact,
  type UserProfile,
  type UserProgress,
} from '../types/domain';

const REF_STORAGE_KEY = 'fv_referral_code_v1';

interface PlatformContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute, options?: { hash?: string; inviteCode?: string }) => void;
  inviteCodeFromUrl: string | null;
  activeReferrer: ReferralDirectoryEntry | null;
  authReady: boolean;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  privateContact: UserPrivateContact | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;

  // Shared public/catalog data
  siteContent: Record<string, SiteContent>;
  brandValues: BrandValue[];
  products: Product[];
  testimonials: Testimonial[];
  courses: Course[];
  lessons: Lesson[];
  knowledgeBase: KnowledgeEntry[];
  userProgressMap: Record<string, boolean>;
  catalogLoading: boolean;
  usingFallbackCatalog: boolean;
  refreshCatalog: () => Promise<void>;
  refreshUserData: () => Promise<void>;

  // Core actions
  submitLead: (lead: Omit<Lead, 'category' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonId: string, completed: boolean) => Promise<void>;
  updateOwnProfile: (patch: {
    displayName: string;
    firstName?: string;
    lastName?: string;
    country?: string;
    city?: string;
    interest?: string;
    phone?: string;
  }) => Promise<void>;
  logUnansweredQuestion: (question: string, userRole: string) => Promise<void>;
  seedInitialCatalog: () => Promise<{ createdCount: number; alreadySeeded: boolean }>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function parseLocation(): { route: AppRoute; inviteCode: string | null } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const queryRef = params.get('ref');

  if (path.startsWith('/invitacion/')) {
    const code = path.replace('/invitacion/', '').split('/')[0].toLowerCase().trim();
    return { route: 'invite', inviteCode: code || null };
  }
  if (path === '/productos') return { route: 'products', inviteCode: queryRef ? queryRef.toLowerCase() : null };
  if (path === '/academia') return { route: 'academy', inviteCode: queryRef ? queryRef.toLowerCase() : null };
  if (path === '/asistente') return { route: 'assistant', inviteCode: queryRef ? queryRef.toLowerCase() : null };
  if (path === '/oficina') return { route: 'office', inviteCode: queryRef ? queryRef.toLowerCase() : null };
  if (path === '/admin') return { route: 'admin', inviteCode: queryRef ? queryRef.toLowerCase() : null };
  return { route: 'home', inviteCode: queryRef ? queryRef.toLowerCase() : null };
}

function routeToPath(route: AppRoute, inviteCode?: string): string {
  if (route === 'invite' && inviteCode) return `/invitacion/${inviteCode}`;
  if (route === 'products') return '/productos';
  if (route === 'academy') return '/academia';
  if (route === 'assistant') return '/asistente';
  if (route === 'office') return '/oficina';
  if (route === 'admin') return '/admin';
  return '/';
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const initialLoc = useMemo(() => parseLocation(), []);
  const [route, setRoute] = useState<AppRoute>(initialLoc.route);
  const [inviteCodeFromUrl, setInviteCodeFromUrl] = useState<string | null>(initialLoc.inviteCode);
  const [activeReferrer, setActiveReferrer] = useState<ReferralDirectoryEntry | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [privateContact, setPrivateContact] = useState<UserPrivateContact | null>(null);
  const [hasAdminGrant, setHasAdminGrant] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [siteContent, setSiteContent] = useState<Record<string, SiteContent>>(DEFAULT_SITE_CONTENT);
  const [brandValues, setBrandValues] = useState<BrandValue[]>(DEFAULT_VALUES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [lessons, setLessons] = useState<Lesson[]>(DEFAULT_LESSONS);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeEntry[]>(DEFAULT_KNOWLEDGE_BASE);
  const [userProgressMap, setUserProgressMap] = useState<Record<string, boolean>>({});
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [usingFallbackCatalog, setUsingFallbackCatalog] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const isSuperAdmin = Boolean(
    firebaseUser?.email === SUPERADMIN_EMAIL && firebaseUser?.emailVerified,
  );
  const isAdmin = isSuperAdmin || hasAdminGrant;

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: { hash?: string; inviteCode?: string }) => {
      const targetPath = routeToPath(nextRoute, options?.inviteCode);
      window.history.pushState({}, '', targetPath + (options?.hash ? `#${options.hash}` : ''));
      setRoute(nextRoute);
      if (options?.inviteCode) {
        setInviteCodeFromUrl(options.inviteCode);
      }
      if (options?.hash) {
        window.setTimeout(() => {
          const el = document.getElementById(options.hash!);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  useEffect(() => {
    const onPopState = () => {
      const loc = parseLocation();
      setRoute(loc.route);
      setInviteCodeFromUrl(loc.inviteCode);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  // Capture & resolve referral code from URL or localStorage
  useEffect(() => {
    const code = (inviteCodeFromUrl || window.localStorage.getItem(REF_STORAGE_KEY) || '')
      .toLowerCase()
      .trim();
    if (!code || !/^[a-z0-9\-]{2,64}$/.test(code)) return;
    if (inviteCodeFromUrl) {
      window.localStorage.setItem(REF_STORAGE_KEY, code);
    }

    let cancelled = false;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'referralDirectory', code));
        if (!cancelled && snap.exists()) {
          const data = snap.data() as ReferralDirectoryEntry;
          if (data.active) {
            setActiveReferrer(data);
          }
        }
      } catch {
        // Silently ignore if directory entry doesn't exist yet
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inviteCodeFromUrl]);

  const refreshCatalog = useCallback(async (userSignedIn?: boolean) => {
    const signedIn = userSignedIn ?? Boolean(auth.currentUser);
    setCatalogLoading(true);
    try {
      const [contentSnap, valuesSnap, productsSnap, testimonialsSnap, coursesSnap, kbSnap, lessonsSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'siteContent'), limit(20))),
          getDocs(query(collection(db, 'brandValues'), limit(30))),
          getDocs(query(collection(db, 'products'), limit(20))),
          getDocs(query(collection(db, 'testimonials'), limit(30))),
          getDocs(query(collection(db, 'courses'), limit(20))),
          getDocs(query(collection(db, 'knowledgeBase'), limit(60))),
          signedIn
            ? getDocs(query(collection(db, 'lessons'), limit(100)))
            : getDocs(query(collection(db, 'lessons'), where('access', '==', 'free'), limit(50))),
        ]);

      let hasAnyRemote = false;

      if (!contentSnap.empty) {
        hasAnyRemote = true;
        const map: Record<string, SiteContent> = { ...DEFAULT_SITE_CONTENT };
        contentSnap.forEach((d) => {
          map[d.id] = d.data() as SiteContent;
        });
        setSiteContent(map);
      }

      if (!valuesSnap.empty) {
        hasAnyRemote = true;
        const list = valuesSnap.docs
          .map((d) => d.data() as BrandValue)
          .sort((a, b) => a.order - b.order);
        setBrandValues(list);
      }

      if (!productsSnap.empty) {
        hasAnyRemote = true;
        const list = productsSnap.docs
          .map((d) => d.data() as Product)
          .sort((a, b) => a.order - b.order);
        setProducts(list);
      }

      if (!testimonialsSnap.empty) {
        hasAnyRemote = true;
        setTestimonials(testimonialsSnap.docs.map((d) => d.data() as Testimonial));
      }

      if (!coursesSnap.empty) {
        hasAnyRemote = true;
        const list = coursesSnap.docs
          .map((d) => d.data() as Course)
          .sort((a, b) => a.order - b.order);
        setCourses(list);
      }

      if (!kbSnap.empty) {
        hasAnyRemote = true;
        setKnowledgeBase(kbSnap.docs.map((d) => d.data() as KnowledgeEntry));
      }

      if (!lessonsSnap.empty) {
        hasAnyRemote = true;
        const remoteLessons = lessonsSnap.docs
          .map((d) => d.data() as Lesson)
          .sort((a, b) => a.order - b.order);
        if (signedIn) {
          setLessons(remoteLessons);
        } else {
          const remoteById = new Map(remoteLessons.map((l) => [l.id, l]));
          const merged = DEFAULT_LESSONS.map((l) => remoteById.get(l.id) || l);
          remoteLessons.forEach((l) => {
            if (!DEFAULT_LESSONS.some((d) => d.id === l.id)) merged.push(l);
          });
          setLessons(merged);
        }
      }

      setUsingFallbackCatalog(!hasAnyRemote);
    } catch (err) {
      console.warn('No se pudo leer todo el catálogo remoto, usando estructura base:', err);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadUserProfileAndProgress = useCallback(async (user: User) => {
    const uid = sanitizeId(user.uid);
    const superAdminFlag = user.email === SUPERADMIN_EMAIL && user.emailVerified;

    let grantedAdmin = false;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      grantedAdmin = adminSnap.exists();
    } catch {
      grantedAdmin = false;
    }
    setHasAdminGrant(grantedAdmin);

    const profileRef = doc(db, 'users', uid);
    let profile: UserProfile | null = null;
    try {
      const snap = await getDoc(profileRef);
      if (snap.exists()) {
        profile = snap.data() as UserProfile;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }

    if (!profile && user.emailVerified && user.email) {
      const displayName = (user.displayName || user.email.split('@')[0] || 'Usuario').slice(0, 140);
      const parts = displayName.split(' ');
      const firstName = (parts[0] || 'Usuario').slice(0, 80);
      const lastName = (parts.slice(1).join(' ') || '').slice(0, 80);
      const baseSlug = slugifyReferralCode(displayName);
      const referralCode = `${baseSlug}-${uid.slice(0, 5).toLowerCase()}`;

      const storedRefCode = (window.localStorage.getItem(REF_STORAGE_KEY) || '').toLowerCase().trim();
      let refUid = '';
      let refCode = '';
      if (storedRefCode && /^[a-z0-9\-]{2,64}$/.test(storedRefCode)) {
        try {
          const rSnap = await getDoc(doc(db, 'referralDirectory', storedRefCode));
          if (rSnap.exists()) {
            const rData = rSnap.data() as ReferralDirectoryEntry;
            if (rData.ownerUid !== uid && rData.active) {
              refUid = rData.ownerUid;
              refCode = rData.code;
            }
          }
        } catch {
          // ignore
        }
      }

      const newProfile: Record<string, unknown> = {
        uid,
        displayName,
        firstName,
        lastName,
        role: superAdminFlag ? 'superadmin' : 'prospect',
        classification: superAdminFlag ? 'socio_activo' : 'nuevo_prospecto',
        referralCode,
        country: '',
        city: '',
        interest: '',
        active: true,
        progressPercent: 0,
        completedLessonsCount: 0,
        isDemo: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastActivityAt: serverTimestamp(),
      };
      if (refUid && refCode) {
        newProfile.referredByUid = refUid;
        newProfile.referredByCode = refCode;
      }

      try {
        await setDoc(profileRef, newProfile);
        await setDoc(doc(db, 'users', uid, 'private', 'contact'), {
          uid,
          email: user.email,
          phone: '',
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'referralDirectory', referralCode), {
          code: referralCode,
          ownerUid: uid,
          ownerName: displayName,
          active: true,
        });
        if (refUid && refCode) {
          const invId = sanitizeId(`inv-${refUid.slice(0, 12)}-${uid.slice(0, 12)}`);
          await setDoc(doc(db, 'invitations', invId), {
            referrerUid: refUid,
            referrerCode: refCode,
            inviteeUid: uid,
            inviteeName: displayName,
            classification: 'nuevo_prospecto',
            source: 'enlace_personal',
            progressPercent: 0,
            createdAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'automations', sanitizeId(`auto-ref-${Date.now()}`)), {
            eventType: 'referral_registered',
            targetName: displayName,
            summary: `Nuevo registro atribuido al enlace de invitación ${refCode}.`,
            channel: 'internal',
            status: 'queued',
            createdAt: serverTimestamp(),
          });
        }
        profile = {
          ...(newProfile as unknown as UserProfile),
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    }

    setUserProfile(profile);

    try {
      const cSnap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
      if (cSnap.exists()) setPrivateContact(cSnap.data() as UserPrivateContact);
    } catch {
      // Non-blocking
    }

    try {
      const pSnap = await getDocs(
        query(collection(db, 'userProgress'), where('uid', '==', uid), limit(150)),
      );
      const map: Record<string, boolean> = {};
      pSnap.forEach((d) => {
        const data = d.data() as UserProgress;
        if (data.completed) map[data.lessonId] = true;
      });
      setUserProgressMap(map);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'userProgress');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await loadUserProfileAndProgress(user);
        } catch (e) {
          console.error(e);
        }
        await refreshCatalog(true);
      } else {
        setUserProfile(null);
        setPrivateContact(null);
        setHasAdminGrant(false);
        setUserProgressMap({});
        await refreshCatalog(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserProfileAndProgress, refreshCatalog]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Sesión iniciada correctamente.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) return;
      setAuthError('No fue posible completar el inicio de sesión con Google. Verifica que las ventanas emergentes estén permitidas.');
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    showToast('Has cerrado sesión.');
    if (route === 'admin' || route === 'office') {
      navigate('home');
    }
  }, [navigate, route, showToast]);

  const submitLead = useCallback(
    async (lead: Omit<Lead, 'category' | 'createdAt' | 'updatedAt'>) => {
      const leadId = sanitizeId(`lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      const payload = {
        firstName: lead.firstName.trim().slice(0, 80),
        lastName: lead.lastName.trim().slice(0, 80),
        email: lead.email.trim().toLowerCase().slice(0, 160),
        phone: lead.phone.trim().slice(0, 40),
        country: lead.country.trim().slice(0, 80),
        city: lead.city.trim().slice(0, 80),
        interest: lead.interest.trim().slice(0, 160),
        referrerCode: (lead.referrerCode || activeReferrer?.code || '').slice(0, 64),
        referrerName: (lead.referrerName || activeReferrer?.ownerName || 'Directo').slice(0, 140),
        category: 'nuevo_prospecto' as const,
        source: lead.source.slice(0, 100),
        notes: (lead.notes || '').slice(0, 1500),
        isDemo: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'leads', leadId), payload);
        const autoId = sanitizeId(`auto-lead-${Date.now()}`);
        await setDoc(doc(db, 'automations', autoId), {
          eventType: lead.source.includes('producto') ? 'info_request' : 'welcome_pending',
          targetName: `${payload.firstName} ${payload.lastName}`.slice(0, 140),
          summary: `Registro desde ${payload.source}. Interés: ${payload.interest}. Pendiente envío por correo/WhatsApp al configurar proveedor.`,
          channel: 'email_pending',
          status: 'pending_provider',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `leads/${leadId}`);
      }
    },
    [activeReferrer],
  );

  const toggleLessonComplete = useCallback(
    async (courseId: string, lessonId: string, completed: boolean) => {
      if (!firebaseUser || !userProfile) {
        showToast('Inicia sesión para guardar tu progreso en la Academia.');
        return;
      }
      const uid = sanitizeId(firebaseUser.uid);
      const progressId = sanitizeId(`${uid}_${lessonId}`);
      const nextMap = { ...userProgressMap, [lessonId]: completed };
      setUserProgressMap(nextMap);

      const activeLessons = lessons.filter((l) => l.active);
      const totalCount = Math.max(activeLessons.length, 1);
      const completedCount = activeLessons.filter((l) => nextMap[l.id]).length;
      const progressPercent = Math.min(100, Math.round((completedCount / totalCount) * 100));

      try {
        await setDoc(doc(db, 'userProgress', progressId), {
          uid,
          courseId,
          lessonId,
          completed,
          updatedAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'users', uid), {
          completedLessonsCount: completedCount,
          progressPercent,
          lastLessonId: lessonId,
          updatedAt: serverTimestamp(),
          lastActivityAt: serverTimestamp(),
        });

        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                completedLessonsCount: completedCount,
                progressPercent,
                lastLessonId: lessonId,
              }
            : prev,
        );

        const courseLessons = activeLessons.filter((l) => l.courseId === courseId);
        const courseCompleted =
          courseLessons.length > 0 && courseLessons.every((l) => nextMap[l.id]);
        if (completed && courseCompleted) {
          const courseName = courses.find((c) => c.id === courseId)?.title || courseId;
          await setDoc(doc(db, 'automations', sanitizeId(`auto-mod-${Date.now()}`)), {
            eventType: 'module_completed',
            targetName: userProfile.displayName,
            summary: `Completó el 100% de ${courseName}. Certificado disponible en Mi Oficina.`,
            channel: 'internal',
            status: 'queued',
            createdAt: serverTimestamp(),
          });
          showToast(`Has completado ${courseName}.`);
        }
      } catch (err) {
        setUserProgressMap(userProgressMap);
        handleFirestoreError(err, OperationType.WRITE, `userProgress/${progressId}`);
      }
    },
    [courses, firebaseUser, lessons, showToast, userProfile, userProgressMap],
  );

  const updateOwnProfile = useCallback(
    async (patch: {
      displayName: string;
      firstName?: string;
      lastName?: string;
      country?: string;
      city?: string;
      interest?: string;
      phone?: string;
    }) => {
      if (!firebaseUser || !userProfile) return;
      const uid = sanitizeId(firebaseUser.uid);
      const displayName = patch.displayName.trim().slice(0, 140) || userProfile.displayName;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName,
          firstName: (patch.firstName || '').slice(0, 80),
          lastName: (patch.lastName || '').slice(0, 80),
          country: (patch.country || '').slice(0, 80),
          city: (patch.city || '').slice(0, 80),
          interest: (patch.interest || '').slice(0, 120),
          updatedAt: serverTimestamp(),
          lastActivityAt: serverTimestamp(),
        });
        if (patch.phone !== undefined && firebaseUser.email) {
          await setDoc(doc(db, 'users', uid, 'private', 'contact'), {
            uid,
            email: firebaseUser.email,
            phone: patch.phone.slice(0, 40),
            updatedAt: serverTimestamp(),
          });
          setPrivateContact({ uid, email: firebaseUser.email, phone: patch.phone.slice(0, 40) });
        }
        await updateDoc(doc(db, 'referralDirectory', userProfile.referralCode), {
          ownerName: displayName,
          active: true,
        });
        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName,
                firstName: patch.firstName,
                lastName: patch.lastName,
                country: patch.country,
                city: patch.city,
                interest: patch.interest,
              }
            : prev,
        );
        showToast('Perfil actualizado.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [firebaseUser, showToast, userProfile],
  );

  const logUnansweredQuestion = useCallback(async (question: string, userRole: string) => {
    const qId = sanitizeId(`uq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    try {
      await setDoc(doc(db, 'unansweredQuestions', qId), {
        question: question.trim().slice(0, 600),
        userRole: userRole.slice(0, 40),
        status: 'pending',
        createdAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking log
    }
  }, []);

  const seedInitialCatalog = useCallback(async () => {
    if (!isAdmin) {
      throw new Error('Solo los administradores pueden inicializar el catálogo.');
    }
    const metaRef = doc(db, 'meta', 'seedState');
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists() && metaSnap.data().seeded === true) {
      return { createdCount: 0, alreadySeeded: true };
    }

    let createdCount = 0;
    const batch1 = writeBatch(db);
    Object.values(DEFAULT_SITE_CONTENT).forEach((item) => {
      batch1.set(doc(db, 'siteContent', item.id), {
        ...item,
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser?.uid || 'admin',
      });
      createdCount += 1;
    });
    DEFAULT_VALUES.forEach((v) => {
      batch1.set(doc(db, 'brandValues', v.id), v);
      createdCount += 1;
    });
    DEFAULT_PRODUCTS.forEach((p) => {
      batch1.set(doc(db, 'products', p.id), p);
      createdCount += 1;
    });
    DEFAULT_TESTIMONIALS.forEach((t) => {
      batch1.set(doc(db, 'testimonials', t.id), { ...t, createdAt: serverTimestamp() });
      createdCount += 1;
    });
    DEFAULT_COURSES.forEach((c) => {
      batch1.set(doc(db, 'courses', c.id), c);
      createdCount += 1;
    });
    DEFAULT_KNOWLEDGE_BASE.forEach((k) => {
      batch1.set(doc(db, 'knowledgeBase', k.id), { ...k, updatedAt: serverTimestamp() });
      createdCount += 1;
    });
    await batch1.commit();

    const batch2 = writeBatch(db);
    DEFAULT_LESSONS.forEach((l) => {
      batch2.set(doc(db, 'lessons', l.id), l);
      createdCount += 1;
    });
    batch2.set(metaRef, { seeded: true, seededAt: serverTimestamp() });
    await batch2.commit();

    await refreshCatalog(true);
    showToast('Catálogo inicial y datos DEMO cargados en Firestore.');
    return { createdCount, alreadySeeded: false };
  }, [firebaseUser?.uid, isAdmin, refreshCatalog, showToast]);

  const refreshUserData = useCallback(async () => {
    if (firebaseUser) {
      await loadUserProfileAndProgress(firebaseUser);
    }
  }, [firebaseUser, loadUserProfileAndProgress]);

  const value: PlatformContextValue = {
    route,
    navigate,
    inviteCodeFromUrl,
    activeReferrer,
    authReady,
    firebaseUser,
    userProfile,
    privateContact,
    isAdmin,
    isSuperAdmin,
    signInWithGoogle,
    logout,
    authError,
    clearAuthError: () => setAuthError(null),
    siteContent,
    brandValues,
    products,
    testimonials,
    courses,
    lessons,
    knowledgeBase,
    userProgressMap,
    catalogLoading,
    usingFallbackCatalog,
    refreshCatalog: () => refreshCatalog(),
    refreshUserData,
    submitLead,
    toggleLessonComplete,
    updateOwnProfile,
    logUnansweredQuestion,
    seedInitialCatalog,
    toast,
    showToast,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform debe utilizarse dentro de PlatformProvider');
  return ctx;
}
