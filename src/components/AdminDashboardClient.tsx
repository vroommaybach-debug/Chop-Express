'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Briefcase,
  Check,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { SITE_CONFIG, formatNaira, type PackageTier } from '@/src/config/site';
import { useAdminSession } from '@/src/context/AdminSessionContext';
import {
  useStorefront,
  type ManagedAssetRecord,
  type ManagedMenuDishRecord,
  type ManagedPortfolioRecord,
} from '@/src/context/StorefrontContext';
import {
  LOCATION_CLUSTERS,
  resolveHubDesignSystem,
  type LagosLocation,
  type LocationCluster,
} from '@/src/data/lagosLocations';
import { MENU_CATEGORIES, type MenuCategoryId, type PortfolioCaseStudy } from '@/src/data/menusAndEvents';
import { CULINARY_IMAGES, type CulinaryImageKey } from '@/src/lib/culinaryAssets';
import {
  HUB_DESIGN_SYSTEMS,
  HUB_DESIGN_SYSTEM_KEYS,
  getDefaultDesignSystemForCluster,
  getHubDesignSystemConfig,
  type HubDesignSystemKey,
} from '@/src/lib/hubDesignSystems';
import { uploadCmsImageFile } from '@/src/lib/imageUpload';
import type { ManagedAssetSlotKey, StoredInquiry } from '@/src/lib/serverStore';
import BrandLogo from './BrandLogo';
import SmartImage from './SmartImage';

export type AdminSection =
  | 'overview'
  | 'assets'
  | 'menus'
  | 'portfolio'
  | 'locations'
  | 'settings'
  | 'inquiries';

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'assets', label: 'Media & Assets', shortLabel: 'Media', icon: ImageIcon },
  { id: 'menus', label: 'Menus & Pricing', shortLabel: 'Menus', icon: UtensilsCrossed },
  { id: 'portfolio', label: 'Event Portfolio', shortLabel: 'Events', icon: Briefcase },
  { id: 'locations', label: 'Lagos Hubs & Styles', shortLabel: 'Hubs', icon: MapPin },
  { id: 'settings', label: 'Site & Hero Config', shortLabel: 'Settings', icon: Settings },
  { id: 'inquiries', label: 'Leads & Quotes', shortLabel: 'Leads', icon: Inbox },
];

const CULINARY_SLOT_META: Array<{
  key: CulinaryImageKey;
  label: string;
  hint: string;
}> = [
  { key: 'heroJollof', label: 'Homepage Hero Dish', hint: 'Main full-bleed party hero backdrop' },
  { key: 'smallChops', label: 'Live Small Chops', hint: 'Menu & puff-puff/samosa section' },
  { key: 'asunGrill', label: 'Asun & Suya Grill', hint: 'Smoky grill & Mainland showcase' },
  { key: 'corporateBox', label: 'Executive Item 7 Box', hint: 'Corporate & B2B partner form header' },
  { key: 'traditionalSwallow', label: 'Traditional Swallow', hint: 'Soups & Indigenous showcase' },
  { key: 'owambeHospitality', label: 'Owambe Service Crew', hint: 'Wedding & Island buffet service' },
];

const ALL_SLOT_OPTIONS: Array<{ key: ManagedAssetSlotKey; label: string }> = [
  { key: 'heroJollof', label: 'Homepage Hero Dish (heroJollof)' },
  { key: 'smallChops', label: 'Live Small Chops Station (smallChops)' },
  { key: 'asunGrill', label: 'Asun & Suya Grill (asunGrill)' },
  { key: 'corporateBox', label: 'Executive Item 7 Box (corporateBox)' },
  { key: 'traditionalSwallow', label: 'Traditional Soups & Swallow (traditionalSwallow)' },
  { key: 'owambeHospitality', label: 'Owambe Hospitality Crew (owambeHospitality)' },
  { key: 'brandLogoLight', label: 'Brand Logo — Light Header (brandLogoLight)' },
  { key: 'brandLogoDark', label: 'Brand Logo — Dark Footer (brandLogoDark)' },
  { key: 'custom', label: 'Custom Asset Library (Portfolio / Reusable)' },
];

function slugifyId(input: string, fallbackPrefix: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return clean || `${fallbackPrefix}-${Date.now()}`;
}

function formatInquiryDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

function shortUrlPreview(url: string): string {
  if (!url) return '';
  if (url.startsWith('data:image/')) {
    const mime = url.slice(5, url.indexOf(';'));
    const approxKb = Math.round((url.length * 0.75) / 1024);
    return `Uploaded ${mime.replace('image/', '').toUpperCase()} (${approxKb} KB)`;
  }
  return url;
}

export default function AdminDashboardClient({
  initialSection = 'overview',
}: {
  initialSection?: string;
}) {
  const { adminToken, setAdminToken, clearAdminSession } = useAdminSession();

  const {
    liveConnected,
    siteSettings,
    managedAssets,
    allMenuDishes,
    portfolioStudies,
    locations,
    locationOverridesMap,
    getAssetForSlot,
    buildWhatsAppUrl,
    refreshStorefront,
  } = useStorefront();

  const resolvedSection: AdminSection = NAV_ITEMS.some((i) => i.id === initialSection)
    ? (initialSection as AdminSection)
    : 'overview';

  const [activeSection, setActiveSection] = useState<AdminSection>(resolvedSection);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  // Mobile-friendly collapsible editors (collapsed by default on small viewports to reduce clutter)
  const [assetEditorOpen, setAssetEditorOpen] = useState(false);
  const [dishEditorOpen, setDishEditorOpen] = useState(false);
  const [caseEditorOpen, setCaseEditorOpen] = useState(false);

  const assetFormRef = useRef<HTMLFormElement | null>(null);
  const dishFormRef = useRef<HTMLFormElement | null>(null);
  const caseFormRef = useRef<HTMLFormElement | null>(null);

  // Passcode status
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsClaim: boolean;
    envManaged: boolean;
  }>({
    loading: true,
    needsClaim: false,
    envManaged: false,
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Login / First-Run Claim Inputs
  const [passcodeInput, setPasscodeInput] = useState('');
  const [claimPasscodeInput, setClaimPasscodeInput] = useState('');
  const [confirmClaimInput, setConfirmClaimInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);

  // Passcode Rotation State
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmNewPasscode, setConfirmNewPasscode] = useState('');

  // Inquiries State
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | StoredInquiry['status']>('all');

  useEffect(() => {
    let active = true;
    void fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json() as Promise<{ needsClaim: boolean; envManaged: boolean }>)
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          needsClaim: Boolean(data.needsClaim),
          envManaged: Boolean(data.envManaged),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, needsClaim: false, envManaged: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const broadcastCmsUpdate = useCallback(async () => {
    await refreshStorefront();
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('chop_express_cms');
      ch.postMessage('updated');
      ch.close();
    }
  }, [refreshStorefront]);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4500);
  }, []);

  const adminFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      if (!adminToken) {
        throw new Error('Admin session locked.');
      }
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${adminToken}`);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        clearAdminSession();
        setAuthError('Admin session expired. Enter your passcode to unlock.');
        throw new Error('Admin session expired.');
      }
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
      }
      return data;
    },
    [adminToken, clearAdminSession]
  );

  useEffect(() => {
    if (!adminToken) return;
    let active = true;

    const loadInquiries = () => {
      void adminFetch('/api/admin/inquiries', { cache: 'no-store' })
        .then((data) => {
          if (active && Array.isArray(data.inquiries)) {
            setInquiries(data.inquiries as StoredInquiry[]);
          }
        })
        .catch(() => {});
    };

    const initTimer = window.setTimeout(loadInquiries, 0);
    const pollTimer = window.setInterval(loadInquiries, 12000);
    return () => {
      active = false;
      window.clearTimeout(initTimer);
      window.clearInterval(pollTimer);
    };
  }, [adminFetch, adminToken]);

  // Site Settings Draft
  const [settingsDraft, setSettingsDraft] = useState({
    brandName: siteSettings.brandName,
    heroEyebrow: siteSettings.heroEyebrow,
    heroHeadline: siteSettings.heroHeadline,
    heroSubheadline: siteSettings.heroSubheadline,
    heroImageUrl: siteSettings.heroImageUrl,
    logoLightUrl: siteSettings.logoLightUrl,
    logoDarkUrl: siteSettings.logoDarkUrl,
    bookingBannerText: siteSettings.bookingBannerText,
    whatsappNumber: siteSettings.whatsappNumber,
    phoneDisplay: siteSettings.phoneDisplay,
    bookingsEmail: siteSettings.bookingsEmail,
    corporateEmail: siteSettings.corporateEmail,
    dispatchHubs: siteSettings.dispatchHubs,
    operatingHours: siteSettings.operatingHours,
    classicMinNgn: siteSettings.classicMinNgn,
    classicMaxNgn: siteSettings.classicMaxNgn,
    premiumMinNgn: siteSettings.premiumMinNgn,
    premiumMaxNgn: siteSettings.premiumMaxNgn,
    vvipMinNgn: siteSettings.vvipMinNgn,
    vvipMaxNgn: siteSettings.vvipMaxNgn,
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setSettingsDraft({
        brandName: siteSettings.brandName,
        heroEyebrow: siteSettings.heroEyebrow,
        heroHeadline: siteSettings.heroHeadline,
        heroSubheadline: siteSettings.heroSubheadline,
        heroImageUrl: siteSettings.heroImageUrl,
        logoLightUrl: siteSettings.logoLightUrl,
        logoDarkUrl: siteSettings.logoDarkUrl,
        bookingBannerText: siteSettings.bookingBannerText,
        whatsappNumber: siteSettings.whatsappNumber,
        phoneDisplay: siteSettings.phoneDisplay,
        bookingsEmail: siteSettings.bookingsEmail,
        corporateEmail: siteSettings.corporateEmail,
        dispatchHubs: siteSettings.dispatchHubs,
        operatingHours: siteSettings.operatingHours,
        classicMinNgn: siteSettings.classicMinNgn,
        classicMaxNgn: siteSettings.classicMaxNgn,
        premiumMinNgn: siteSettings.premiumMinNgn,
        premiumMaxNgn: siteSettings.premiumMaxNgn,
        vvipMinNgn: siteSettings.vvipMinNgn,
        vvipMaxNgn: siteSettings.vvipMaxNgn,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [siteSettings]);

  // Create / Edit Asset Form
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [assetForm, setAssetForm] = useState<{
    title: string;
    slotKey: ManagedAssetSlotKey;
    imageUrl: string;
    altText: string;
    caption: string;
  }>({
    title: '',
    slotKey: 'heroJollof',
    imageUrl: '',
    altText: '',
    caption: '',
  });

  // Dishes Form
  const [editingDish, setEditingDish] = useState<ManagedMenuDishRecord | null>(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    categoryId: 'item-7-classics' as MenuCategoryId,
    description: '',
    tier: 'Premium' as PackageTier,
    spiceNote: 'Balanced Lagos heat',
    pairingHint: 'Pairs with Party Jollof & plantain',
    active: true,
    sortOrder: 10,
  });

  // Portfolio Form
  const [editingCase, setEditingCase] = useState<string | null>(null);
  const [caseForm, setCaseForm] = useState({
    title: '',
    eventType: 'Wedding' as PortfolioCaseStudy['eventType'],
    locationName: 'Lekki Phase 1',
    locationSlug: 'lekki-phase-1',
    guestsServed: 350,
    serviceWindow: '45 mins full hall service',
    menuHighlightsText: 'Smoky Party Jollof, Live Small Chops, Sizzling Asun',
    outcomeQuote: '',
    imageUrl: '',
    imageKey: 'owambeHospitality' as CulinaryImageKey,
    active: true,
  });

  // Locations Form & Add-Area Drawer
  const [selectedLocSlug, setSelectedLocSlug] = useState(locations[0]?.slug || 'lekki-phase-1');
  const [locSearch, setLocSearch] = useState('');
  const [newAreaOpen, setNewAreaOpen] = useState(false);
  const [confirmDeleteLocSlug, setConfirmDeleteLocSlug] = useState<string | null>(null);
  const [confirmDeleteCaseId, setConfirmDeleteCaseId] = useState<string | null>(null);

  const activeLocationObj = useMemo(
    () => locations.find((l) => l.slug === selectedLocSlug) || locations[0],
    [locations, selectedLocSlug]
  );

  const buildLocFormFromObj = useCallback((loc: LagosLocation) => ({
    name: loc.name,
    cluster: loc.cluster,
    designSystem: resolveHubDesignSystem(loc),
    heroImageUrl: loc.heroImageUrl || '',
    heroHeadline: loc.heroHeadline,
    localIntro: loc.localIntro,
    landmarkVenuesText: loc.landmarkVenues.join(', '),
    recommendedPackageName: loc.recommendedPackage.name,
    recommendedTier: loc.recommendedPackage.tier,
    logisticsNote: loc.logisticsNote,
    faqQuestion: loc.localFaq.question,
    faqAnswer: loc.localFaq.answer,
    testimonialQuote: loc.testimonial.quote,
    testimonialAuthor: loc.testimonial.author,
    testimonialEventType: loc.testimonial.eventType,
  }), []);

  const [locForm, setLocForm] = useState(() => buildLocFormFromObj(activeLocationObj));

  const [newAreaForm, setNewAreaForm] = useState({
    name: '',
    slug: '',
    cluster: 'Island Luxury & Corporate' as LocationCluster,
    designSystem: 'swiss-editorial' as HubDesignSystemKey,
    heroImageUrl: '',
    heroHeadline: '',
    localIntro: '',
    landmarkVenuesText: '',
    recommendedPackageName: '',
    recommendedTier: 'Premium' as PackageTier,
    logisticsNote: '',
    faqQuestion: '',
    faqAnswer: '',
    testimonialQuote: '',
    testimonialAuthor: '',
  });

  const handleSelectLocation = (slug: string) => {
    setSelectedLocSlug(slug);
    setConfirmDeleteLocSlug(null);
    setNewAreaOpen(false);
    const target = locations.find((l) => l.slug === slug);
    if (target) {
      setLocForm(buildLocFormFromObj(target));
    }
  };

  // Switch sections purely via React state + history URL sync so the component NEVER remounts
  const navigateSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMoreOpen(false);
    if (typeof window !== 'undefined') {
      const nextUrl = section === 'overview' ? '/admin' : `/admin/${section}`;
      if (window.location.pathname !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClaimInitialPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (claimPasscodeInput.trim().length < 4) {
      setAuthError('Passcode must be at least 4 characters.');
      return;
    }
    if (claimPasscodeInput !== confirmClaimInput) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: claimPasscodeInput.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not initialize passcode.');
        return;
      }
      setAdminToken(data.token);
      setAuthStatus((prev) => ({ ...prev, needsClaim: false }));
      setClaimPasscodeInput('');
      setConfirmClaimInput('');
    } catch {
      setAuthError('Network error while setting initial passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Incorrect passcode.');
        return;
      }
      setAdminToken(data.token);
      setPasscodeInput('');
    } catch {
      setAuthError('Network error while verifying passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRotatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPasscode.trim().length < 4) {
      showToast('error', 'New passcode must be at least 4 characters.');
      return;
    }
    if (newPasscode !== confirmNewPasscode) {
      showToast('error', 'New passcodes do not match.');
      return;
    }

    setBusy(true);
    try {
      await adminFetch('/api/admin/passcode', {
        method: 'POST',
        body: JSON.stringify({
          currentPasscode: currentPasscode.trim(),
          newPasscode: newPasscode.trim(),
        }),
      });
      setCurrentPasscode('');
      setNewPasscode('');
      setConfirmNewPasscode('');
      showToast('success', 'Admin passcode updated cleanly.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update passcode.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'PUT',
        body: JSON.stringify({ kind: 'siteSettings', data: settingsDraft }),
      });
      await broadcastCmsUpdate();
      showToast('success', 'Site settings, logos & Naira rates synced live.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncBaseline = async () => {
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({ kind: 'syncBaseline' }),
      });
      await broadcastCmsUpdate();
      showToast('success', 'Starter menu catalog synced for live editing.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not sync baseline.');
    } finally {
      setBusy(false);
    }
  };

  // Upload image helper supporting Asset Studio, Slot Quick-Swap, Settings Hero/Logos, and Portfolio
  const handleFileUpload = async (
    file: File,
    targetKey: string,
    onDone: (imageUrl: string) => Promise<void> | void,
    preserveTransparency = false
  ) => {
    if (!adminToken) return;
    setUploadingTarget(targetKey);
    try {
      const uploadedUrl = await uploadCmsImageFile(file, adminToken, { preserveTransparency });
      await onDone(uploadedUrl);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingTarget(null);
    }
  };

  // 1-Tap Quick Slot Upload & Publish
  const handleQuickSlotUpload = async (
    slotKey: ManagedAssetSlotKey,
    defaultTitle: string,
    defaultAlt: string,
    defaultCaption: string,
    file: File
  ) => {
    const isLogo = slotKey === 'brandLogoLight' || slotKey === 'brandLogoDark';
    await handleFileUpload(
      file,
      `slot-${slotKey}`,
      async (uploadedUrl) => {
        const existingActive = managedAssets.find((a) => a.slotKey === slotKey);
        await adminFetch('/api/admin/cms', {
          method: 'POST',
          body: JSON.stringify({
            kind: 'asset',
            data: {
              id: existingActive?.id || `slot-${slotKey}`,
              title: existingActive?.title || defaultTitle,
              slotKey,
              imageUrl: uploadedUrl,
              altText: existingActive?.altText || defaultAlt,
              caption: existingActive?.caption || defaultCaption,
              active: true,
            },
          }),
        });
        await broadcastCmsUpdate();
        showToast('success', `${defaultTitle} updated live across the storefront.`);
      },
      isLogo
    );
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.imageUrl.trim()) {
      showToast('error', 'Upload an image file or paste an HTTPS URL first.');
      return;
    }
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'asset',
          data: {
            ...assetForm,
            id: editingAssetId || undefined,
          },
        }),
      });
      await broadcastCmsUpdate();
      setEditingAssetId(null);
      setAssetForm({
        title: '',
        slotKey: 'heroJollof',
        imageUrl: '',
        altText: '',
        caption: '',
      });
      setAssetEditorOpen(false);
      showToast('success', 'Asset saved & live across matching storefront slots.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save asset.');
    } finally {
      setBusy(false);
    }
  };

  const startEditingAsset = (asset: ManagedAssetRecord) => {
    setEditingAssetId(asset.id);
    setAssetForm({
      title: asset.title,
      slotKey: asset.slotKey,
      imageUrl: asset.imageUrl,
      altText: asset.altText,
      caption: asset.caption,
    });
    setAssetEditorOpen(true);
    window.setTimeout(() => assetFormRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const startEditingSlot = (
    slotKey: ManagedAssetSlotKey,
    title: string,
    imageUrl: string,
    altText: string,
    caption: string
  ) => {
    const existing = managedAssets.find((a) => a.slotKey === slotKey && a.active)
      || managedAssets.find((a) => a.slotKey === slotKey);
    setEditingAssetId(existing?.id || `slot-${slotKey}`);
    setAssetForm({
      title: existing?.title || title,
      slotKey,
      imageUrl: existing?.imageUrl || imageUrl,
      altText: existing?.altText || altText,
      caption: existing?.caption || caption,
    });
    setAssetEditorOpen(true);
    window.setTimeout(() => assetFormRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const handleToggleAsset = async (assetId: string, nextActive: boolean) => {
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({ kind: 'assetToggle', id: assetId, active: nextActive }),
      });
      await broadcastCmsUpdate();
      showToast('success', nextActive ? 'Asset activated.' : 'Reverted slot to default.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not update asset.');
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      await adminFetch('/api/admin/cms', {
        method: 'DELETE',
        body: JSON.stringify({ kind: 'asset', id: assetId }),
      });
      await broadcastCmsUpdate();
      showToast('success', 'Asset deleted and slot restored if applicable.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete asset.');
    }
  };

  const handleResetSlotToDefault = async (slotKey: ManagedAssetSlotKey) => {
    try {
      const matching = managedAssets.filter((a) => a.slotKey === slotKey && a.active);
      for (const item of matching) {
        await adminFetch('/api/admin/cms', {
          method: 'POST',
          body: JSON.stringify({ kind: 'assetToggle', id: item.id, active: false }),
        });
      }
      if (slotKey === 'heroJollof' && siteSettings.heroImageUrl) {
        await adminFetch('/api/admin/cms', {
          method: 'PUT',
          body: JSON.stringify({
            kind: 'siteSettings',
            data: { ...settingsDraft, heroImageUrl: '' },
          }),
        });
      } else if (slotKey === 'brandLogoLight' && siteSettings.logoLightUrl) {
        await adminFetch('/api/admin/cms', {
          method: 'PUT',
          body: JSON.stringify({
            kind: 'siteSettings',
            data: { ...settingsDraft, logoLightUrl: '' },
          }),
        });
      } else if (slotKey === 'brandLogoDark' && siteSettings.logoDarkUrl) {
        await adminFetch('/api/admin/cms', {
          method: 'PUT',
          body: JSON.stringify({
            kind: 'siteSettings',
            data: { ...settingsDraft, logoDarkUrl: '' },
          }),
        });
      }
      await broadcastCmsUpdate();
      showToast('success', 'Restored default storefront asset.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not reset slot.');
    }
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'dish',
          data: {
            ...dishForm,
            id: editingDish?.id,
          },
        }),
      });
      await broadcastCmsUpdate();
      setEditingDish(null);
      setDishForm({
        name: '',
        categoryId: 'item-7-classics',
        description: '',
        tier: 'Premium',
        spiceNote: 'Balanced Lagos heat',
        pairingHint: '',
        active: true,
        sortOrder: 10,
      });
      setDishEditorOpen(false);
      showToast('success', 'Dish published to live Menu Explorer.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save dish.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleDish = async (dish: ManagedMenuDishRecord) => {
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'dishToggle',
          dish: {
            id: dish.id,
            name: dish.name,
            categoryId: dish.categoryId,
            description: dish.description,
            tier: dish.tier,
            spiceNote: dish.spiceNote,
            pairingHint: dish.pairingHint,
            sortOrder: dish.sortOrder,
            nextActive: !dish.active,
          },
        }),
      });
      await broadcastCmsUpdate();
      showToast('success', `Updated "${dish.name}" visibility.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not toggle dish.');
    }
  };

  const handleSavePortfolioCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const highlights = caseForm.menuHighlightsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'portfolio',
          data: {
            id: editingCase || undefined,
            title: caseForm.title,
            eventType: caseForm.eventType,
            locationName: caseForm.locationName,
            locationSlug: caseForm.locationSlug,
            guestsServed: caseForm.guestsServed,
            serviceWindow: caseForm.serviceWindow,
            menuHighlights: highlights,
            outcomeQuote: caseForm.outcomeQuote,
            imageUrl: caseForm.imageUrl,
            imageKey: caseForm.imageKey,
            active: caseForm.active,
          },
        }),
      });
      await broadcastCmsUpdate();
      setEditingCase(null);
      setCaseForm({
        title: '',
        eventType: 'Wedding',
        locationName: 'Lekki Phase 1',
        locationSlug: 'lekki-phase-1',
        guestsServed: 350,
        serviceWindow: '45 mins full hall service',
        menuHighlightsText: 'Smoky Party Jollof, Live Small Chops, Sizzling Asun',
        outcomeQuote: '',
        imageUrl: '',
        imageKey: 'owambeHospitality',
        active: true,
      });
      setCaseEditorOpen(false);
      showToast('success', 'Case study synced live to Portfolio Grid.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not save case study.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLocationOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'locationOverride',
          slug: activeLocationObj.slug,
          data: locForm,
        }),
      });
      await broadcastCmsUpdate();
      showToast('success', `Updated ${locForm.name} landing page, image & style live.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save hub updates.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaForm.name.trim()) {
      showToast('error', 'Enter a neighborhood name first.');
      return;
    }
    setBusy(true);
    try {
      const res = (await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'locationCreate',
          data: newAreaForm,
        }),
      })) as { location?: { slug: string; name: string } };
      await broadcastCmsUpdate();
      setNewAreaOpen(false);
      if (res.location?.slug) {
        setSelectedLocSlug(res.location.slug);
        setLocForm({
          name: newAreaForm.name.trim(),
          cluster: newAreaForm.cluster,
          designSystem: newAreaForm.designSystem,
          heroImageUrl: newAreaForm.heroImageUrl,
          heroHeadline:
            newAreaForm.heroHeadline.trim() ||
            `Elevated Item 7 & Live Party Catering in ${newAreaForm.name.trim()}.`,
          localIntro:
            newAreaForm.localIntro.trim() ||
            `Chop Express brings piping-hot smoky Party Jollof, sizzling Asun stations, and uniformed stewards straight to estates and event halls in ${newAreaForm.name.trim()}.`,
          landmarkVenuesText: newAreaForm.landmarkVenuesText || `${newAreaForm.name.trim()} Event Axis`,
          recommendedPackageName:
            newAreaForm.recommendedPackageName.trim() ||
            `${newAreaForm.name.trim()} Signature Item 7 Experience`,
          recommendedTier: newAreaForm.recommendedTier,
          logisticsNote:
            newAreaForm.logisticsNote.trim() ||
            `Early-morning thermal-locked dispatch across ${newAreaForm.name.trim()} ensures piping hot arrival 90 minutes ahead of guest seating.`,
          faqQuestion:
            newAreaForm.faqQuestion.trim() ||
            `Do you manage estate gate passes and live setups in ${newAreaForm.name.trim()}?`,
          faqAnswer:
            newAreaForm.faqAnswer.trim() ||
            `Yes. Our dispatch coordinators handle gate clearance in ${newAreaForm.name.trim()} 24 hours ahead and bring smokeless live stations.`,
          testimonialQuote:
            newAreaForm.testimonialQuote.trim() ||
            `Our guests in ${newAreaForm.name.trim()} could not stop talking about the smoky Jollof and fast uniformed table service.`,
          testimonialAuthor: newAreaForm.testimonialAuthor.trim() || 'Chop Express Host',
          testimonialEventType: `Celebration Reception, ${newAreaForm.name.trim()}`,
        });
      }
      setNewAreaForm({
        name: '',
        slug: '',
        cluster: 'Island Luxury & Corporate',
        designSystem: 'swiss-editorial',
        heroImageUrl: '',
        heroHeadline: '',
        localIntro: '',
        landmarkVenuesText: '',
        recommendedPackageName: '',
        recommendedTier: 'Premium',
        logisticsNote: '',
        faqQuestion: '',
        faqAnswer: '',
        testimonialQuote: '',
        testimonialAuthor: '',
      });
      showToast('success', `Added ${res.location?.name || 'new Lagos area'} live.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create area.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLocation = async (slug: string, name: string) => {
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'DELETE',
        body: JSON.stringify({ kind: 'location', id: slug }),
      });
      await broadcastCmsUpdate();
      setConfirmDeleteLocSlug(null);
      const nextHub = locations.find((l) => l.slug !== slug);
      if (nextHub) {
        setSelectedLocSlug(nextHub.slug);
        setLocForm(buildLocFormFromObj(nextHub));
      }
      showToast('success', `Removed ${name} from active Lagos hubs.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete area.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePortfolioCase = async (id: string, title: string) => {
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'DELETE',
        body: JSON.stringify({ kind: 'portfolio', id }),
      });
      await broadcastCmsUpdate();
      setConfirmDeleteCaseId(null);
      showToast('success', `Deleted event "${title}".`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete event.');
    } finally {
      setBusy(false);
    }
  };

  const openCaseEditorForArea = (study?: ManagedPortfolioRecord, targetLoc?: LagosLocation) => {
    setActiveSection('portfolio');
    if (typeof window !== 'undefined' && window.location.pathname !== '/admin/portfolio') {
      window.history.replaceState(null, '', '/admin/portfolio');
    }
    if (study) {
      setEditingCase(study.id);
      setCaseForm({
        title: study.title,
        eventType: study.eventType,
        locationName: study.locationName,
        locationSlug: study.locationSlug,
        guestsServed: study.guestsServed,
        serviceWindow: study.serviceWindow,
        menuHighlightsText: study.menuHighlights.join(', '),
        outcomeQuote: study.outcomeQuote,
        imageUrl: study.imageUrl || '',
        imageKey: study.imageKey,
        active: study.active,
      });
    } else if (targetLoc) {
      setEditingCase(null);
      setCaseForm({
        title: '',
        eventType: 'Wedding',
        locationName: targetLoc.name,
        locationSlug: targetLoc.slug,
        guestsServed: 350,
        serviceWindow: '45 mins full hall service',
        menuHighlightsText: 'Smoky Party Jollof, Live Small Chops, Sizzling Asun',
        outcomeQuote: '',
        imageUrl: '',
        imageKey: 'owambeHospitality',
        active: true,
      });
    }
    setCaseEditorOpen(true);
    window.setTimeout(() => caseFormRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: StoredInquiry['status']
  ) => {
    try {
      await adminFetch('/api/admin/inquiries', {
        method: 'PATCH',
        body: JSON.stringify({ id, status }),
      });
      setInquiries((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status } : row))
      );
      showToast('success', `Inquiry marked as ${status}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  if (authStatus.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 text-[#191817]">
        <div className="rounded-2xl border border-[#191817]/10 bg-white px-6 py-5 text-sm text-[#57514B]">
          Loading Chop Express Admin Console...
        </div>
      </div>
    );
  }

  if (authStatus.needsClaim && !adminToken) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#191817]">
        <form
          onSubmit={handleClaimInitialPasscode}
          className="w-full max-w-md rounded-2xl border border-[#191817]/12 bg-white p-6 sm:p-8"
        >
          <BrandLogo size="md" surface="light" className="mb-4" />
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C24D00]">
            <KeyRound className="h-4 w-4" />
            <span>Chop Express · First-Run Passcode Setup</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Set Admin Access Code
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#57514B] sm:text-sm">
            Enter your initial admin passcode below (for example,{' '}
            <code className="font-mono-tabular font-semibold text-[#191817]">123456</code>). You can
            update it anytime inside Admin Settings.
          </p>

          {authError && (
            <p className="mt-4 rounded-lg border border-[#C24D00]/30 bg-[#F58220]/10 px-3 py-2 text-xs text-[#C24D00]">
              {authError}
            </p>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#191817]">
                Initial Passcode (4–64 chars)
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  required
                  minLength={4}
                  maxLength={64}
                  value={claimPasscodeInput}
                  onChange={(e) => setClaimPasscodeInput(e.target.value)}
                  placeholder="Enter access code (e.g. 123456)"
                  className="w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3.5 py-2.5 pr-10 font-mono-tabular text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((p) => !p)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57514B] hover:text-[#191817]"
                >
                  {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#191817]">Confirm Passcode</label>
              <input
                type={showPasscode ? 'text' : 'password'}
                required
                minLength={4}
                maxLength={64}
                value={confirmClaimInput}
                onChange={(e) => setConfirmClaimInput(e.target.value)}
                placeholder="Re-enter passcode"
                className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3.5 py-2.5 font-mono-tabular text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#F58220] px-5 py-3 text-xs font-bold text-[#191817] transition-colors hover:bg-[#E07010] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-[#191817]" />
            {authBusy ? 'Saving Passcode...' : 'Activate Admin Passcode & Enter'}
          </button>

          <div className="mt-5 border-t border-[#191817]/10 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-[#57514B] hover:text-[#191817]">
              Return to Chop Express Storefront
            </Link>
          </div>
        </form>
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#191817]">
        <form
          onSubmit={handleVerifyPasscode}
          className="w-full max-w-md rounded-2xl border border-[#191817]/12 bg-white p-6 sm:p-8"
        >
          <BrandLogo size="md" surface="light" className="mb-4" />
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C24D00]">
            <Lock className="h-4 w-4" />
            <span>Chop Express · Admin Passcode Gate</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Admin &amp; Asset Console
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#57514B] sm:text-sm">
            Enter your admin passcode to manage storefront photos, logos, menus, Naira rates, and
            live quotes.
          </p>

          {authError && (
            <p className="mt-4 rounded-lg border border-[#C24D00]/30 bg-[#F58220]/10 px-3 py-2 text-xs text-[#C24D00]">
              {authError}
            </p>
          )}

          <div className="mt-5">
            <label className="block text-xs font-semibold text-[#191817]">Admin Passcode</label>
            <div className="relative mt-1.5">
              <input
                type={showPasscode ? 'text' : 'password'}
                required
                autoFocus
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3.5 py-2.5 pr-10 font-mono-tabular text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((p) => !p)}
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57514B] hover:text-[#191817]"
              >
                {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#191817] px-5 py-3 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#F58220] hover:text-[#191817] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4 text-[#F58220]" />
            {authBusy ? 'Verifying...' : 'Unlock Admin Console'}
          </button>

          <div className="mt-5 border-t border-[#191817]/10 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-[#57514B] hover:text-[#191817]">
              Return to Chop Express Storefront
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const filteredLocations = locSearch.trim()
    ? locations.filter(
        (l) =>
          l.name.toLowerCase().includes(locSearch.toLowerCase()) ||
          l.slug.toLowerCase().includes(locSearch.toLowerCase())
      )
    : locations;

  const filteredInquiries =
    inquiryFilter === 'all'
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const activeLogoLightSrc = siteSettings.logoLightUrl || SITE_CONFIG.logoUrl;
  const activeLogoDarkSrc = siteSettings.logoDarkUrl || SITE_CONFIG.logoDarkUrl;

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#191817]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#191817]/10 bg-[#191817] text-[#FAF7F2] lg:flex">
        <div>
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo size="sm" surface="dark" />
            </Link>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#F58220]">
              ADMIN
            </span>
          </div>

          <nav aria-label="Admin Navigation" className="space-y-1 p-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#F58220] font-bold text-[#191817]'
                      : 'text-[#C5BCB2] hover:bg-white/5 hover:text-[#FAF7F2]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.id === 'inquiries' && newInquiriesCount > 0 && (
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        active ? 'text-[#191817]' : 'text-[#F58220]'
                      }`}
                    >
                      {newInquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-4 text-xs text-[#C5BCB2]">
          <p className="truncate font-semibold text-[#FAF7F2]">Passcode Session Active</p>
          <p className="mt-0.5 truncate text-[11px]">
            {authStatus.envManaged ? 'Managed via Env Config' : 'Custom Passcode Protected'}
          </p>
          <button
            type="button"
            onClick={() => clearAdminSession()}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F58220] hover:underline"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock Console
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Up "More" Sheet */}
      {mobileMoreOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMoreOpen(false)}
            className="flex-1 bg-black/55 backdrop-blur-xs"
          />
          <div className="rounded-t-2xl border-t border-white/10 bg-[#191817] p-5 pb-7 text-[#FAF7F2]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <BrandLogo size="sm" surface="dark" />
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#C5BCB2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'portfolio', label: 'Event Portfolio', icon: Briefcase },
                  { id: 'locations', label: 'Lagos Hubs & Styles', icon: MapPin },
                  { id: 'settings', label: 'Site & Passcode', icon: Settings },
                  { id: 'overview', label: 'Overview Home', icon: LayoutDashboard },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateSection(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-left text-xs font-semibold ${
                      active
                        ? 'bg-[#F58220] font-bold text-[#191817]'
                        : 'bg-white/8 text-[#FAF7F2]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 font-semibold text-[#FAF7F2]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#F58220]" />
                View Live Storefront
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  clearAdminSession();
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#F58220]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock Console
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#191817]/10 bg-white px-4 sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate font-display text-base font-bold text-[#191817] lg:hidden">
              {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
            </span>
            <div className="hidden text-xs text-[#57514B] lg:block">
              <span>Chop Express</span>
              <span aria-hidden="true"> / </span>
              <span>Admin</span>
              <span aria-hidden="true"> / </span>
              <span className="font-semibold text-[#191817]">
                {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs sm:gap-4">
            <span className="hidden font-mono-tabular text-[#1B4D3E] sm:inline">
              {liveConnected ? 'Realtime SSE Stream Active' : 'Connecting Live Stream...'}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#191817]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#191817] hover:border-[#F58220] sm:px-3 sm:text-xs"
            >
              Live Site
              <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => clearAdminSession()}
              aria-label="Lock Admin Console"
              className="inline-flex items-center gap-1 rounded-lg border border-[#191817]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#C24D00] lg:hidden"
            >
              <Lock className="h-3 w-3" />
              Lock
            </button>
          </div>
        </header>

        {feedback && (
          <div
            className={`border-b px-4 py-2.5 text-xs font-semibold sm:px-6 ${
              feedback.type === 'success'
                ? 'border-[#1B4D3E]/25 bg-[#1B4D3E]/10 text-[#1B4D3E]'
                : 'border-[#C24D00]/25 bg-[#F58220]/10 text-[#C24D00]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-10">
          {/* 1. OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Operations &amp; Real-Time CMS
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Upload photos, swap logos, edit Naira pricing, and review incoming quote leads
                    in real time.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSyncBaseline()}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817] disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5 text-[#F58220]" />
                  Sync Starter Dishes
                </button>
              </div>

              {/* 1-Tap Quick Actions (Simplified Flow on Mobile & Desktop) */}
              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => navigateSection('assets')}
                  className="flex items-center justify-between rounded-2xl border border-[#F58220]/35 bg-[#191817] p-4 text-left text-[#FAF7F2] transition-colors hover:border-[#F58220]"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#F58220]">1-Tap Visuals</p>
                    <p className="mt-0.5 font-display text-base font-semibold">
                      Upload Hero, Dish &amp; Logo Photos
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#F58220]" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateSection('menus')}
                  className="flex items-center justify-between rounded-2xl border border-[#191817]/12 bg-white p-4 text-left transition-colors hover:border-[#F58220]"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#C24D00]">Menu &amp; Pricing</p>
                    <p className="mt-0.5 font-display text-base font-semibold text-[#191817]">
                      Edit Dishes &amp; Naira Tiers
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#57514B]" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateSection('settings')}
                  className="flex items-center justify-between rounded-2xl border border-[#191817]/12 bg-white p-4 text-left transition-colors hover:border-[#F58220]"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#1B4D3E]">Copy &amp; Security</p>
                    <p className="mt-0.5 font-display text-base font-semibold text-[#191817]">
                      Headline, WhatsApp &amp; Passcode
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#57514B]" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-[#191817]/10 bg-white p-4 sm:p-5">
                  <p className="text-[11px] text-[#57514B] sm:text-xs">Live Dishes</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold sm:mt-2 sm:text-3xl">
                    {allMenuDishes.filter((d) => d.active).length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57514B] sm:text-xs">
                    {allMenuDishes.filter((d) => d.isCustomOverride).length} CMS-managed
                  </p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-4 sm:p-5">
                  <p className="text-[11px] text-[#57514B] sm:text-xs">Managed Assets</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold sm:mt-2 sm:text-3xl">
                    {managedAssets.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57514B] sm:text-xs">
                    8 slots + library
                  </p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-4 sm:p-5">
                  <p className="text-[11px] text-[#57514B] sm:text-xs">Lagos Hubs</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold sm:mt-2 sm:text-3xl">
                    {Object.keys(locationOverridesMap).length} / 26
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57514B] sm:text-xs">All 26 routes live</p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-4 sm:p-5">
                  <p className="text-[11px] text-[#57514B] sm:text-xs">Quote Leads</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#C24D00] sm:mt-2 sm:text-3xl">
                    {inquiries.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#57514B] sm:text-xs">
                    {newInquiriesCount} new awaiting review
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#191817]/10 pb-3 sm:pb-4">
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Latest Quote &amp; B2B Leads
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateSection('inquiries')}
                    className="text-xs font-semibold text-[#C24D00] hover:underline"
                  >
                    Open Full CRM
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#57514B] sm:text-sm">
                    No quote or partner inquiries recorded yet. Submissions from the Quote Estimator
                    and B2B Portal appear here automatically.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-[#191817]/10">
                    {inquiries.slice(0, 5).map((inq) => (
                      <div
                        key={inq.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#191817]">
                            {inq.contactName || inq.organization || 'Anonymous Lead'} ·{' '}
                            <span className="text-[#C24D00]">{inq.eventType}</span>
                          </p>
                          <p className="text-[11px] text-[#57514B] sm:text-xs">
                            {inq.cityName || 'Lagos'} · {inq.guestCount.toLocaleString()} guests ·{' '}
                            {inq.tier} · {formatInquiryDate(inq.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-tabular text-xs font-semibold text-[#191817]">
                            {inq.estimatedMinNgn > 0
                              ? `${formatNaira(inq.estimatedMinNgn)}–${formatNaira(inq.estimatedMaxNgn)}`
                              : inq.inquiryType}
                          </span>
                          <span className="rounded-md bg-[#F2ECE4] px-2 py-0.5 text-[11px] font-semibold text-[#191817]">
                            {inq.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. MEDIA & ASSETS STUDIO (WITH REAL DEVICE UPLOAD + CREATE/EDIT SITEWIDE) */}
          {activeSection === 'assets' && (
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Media, Logos &amp; Sitewide Assets
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Upload photos from your phone or computer to replace the Hero banner, any dish
                    section, brand logos, or custom portfolio images in one tap.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingAssetId(null);
                    setAssetForm({
                      title: '',
                      slotKey: 'custom',
                      imageUrl: '',
                      altText: '',
                      caption: '',
                    });
                    setAssetEditorOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  {assetEditorOpen ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Hide Upload Studio
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Upload New Asset
                    </>
                  )}
                </button>
              </div>

              {/* Create / Edit Asset Studio */}
              {assetEditorOpen && (
                <form
                  ref={assetFormRef}
                  onSubmit={handleSaveAsset}
                  className="grid gap-4 rounded-2xl border border-[#F58220]/45 bg-white p-4 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-[#191817]/10 pb-3">
                    <h2 className="font-display text-lg font-semibold sm:text-xl">
                      {editingAssetId ? 'Edit Visual Asset' : 'Upload & Publish Visual Asset'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAssetId(null);
                        setAssetEditorOpen(false);
                      }}
                      className="text-xs font-semibold text-[#57514B] hover:text-[#191817]"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#191817]">
                        Target Website Slot
                      </label>
                      <select
                        value={assetForm.slotKey}
                        onChange={(e) =>
                          setAssetForm((p) => ({
                            ...p,
                            slotKey: e.target.value as ManagedAssetSlotKey,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        {ALL_SLOT_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#191817]">
                        Asset Name / Title
                      </label>
                      <input
                        type="text"
                        required
                        value={assetForm.title}
                        onChange={(e) => setAssetForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="e.g. Victoria Island Jollof Buffet"
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {/* Upload from Device + Preview + Optional URL */}
                  <div className="rounded-xl border border-dashed border-[#F58220]/60 bg-[#FAF7F2] p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      {assetForm.imageUrl && (
                        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-[#191817]/15 bg-[#191817]">
                          <Image
                            src={assetForm.imageUrl}
                            alt={assetForm.altText || 'Asset preview'}
                            fill
                            sizes="144px"
                            referrerPolicy="no-referrer"
                            className="object-contain"
                          />
                        </div>
                      )}

                      <div className="flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                            {uploadingTarget === 'editor-asset' ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                                Upload Image File
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const isLogo =
                                  assetForm.slotKey === 'brandLogoLight' ||
                                  assetForm.slotKey === 'brandLogoDark';
                                void handleFileUpload(
                                  file,
                                  'editor-asset',
                                  (imageUrl) => {
                                    setAssetForm((p) => ({
                                      ...p,
                                      imageUrl,
                                      title: p.title || file.name.replace(/\.[^.]+$/, ''),
                                    }));
                                  },
                                  isLogo
                                );
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-[#57514B]">
                            PNG, JPG, WebP · Auto-optimized for mobile &amp; Vercel
                          </span>
                        </div>

                        <input
                          type="text"
                          required
                          value={assetForm.imageUrl}
                          onChange={(e) =>
                            setAssetForm((p) => ({ ...p, imageUrl: e.target.value }))
                          }
                          placeholder="Uploaded image data or paste https://... URL"
                          className="w-full rounded-lg border border-[#191817]/15 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#191817]">Alt Text</label>
                      <input
                        type="text"
                        required
                        value={assetForm.altText}
                        onChange={(e) => setAssetForm((p) => ({ ...p, altText: e.target.value }))}
                        placeholder="Describe dish or logo for accessibility"
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#191817]">
                        Editorial Caption
                      </label>
                      <input
                        type="text"
                        value={assetForm.caption}
                        onChange={(e) => setAssetForm((p) => ({ ...p, caption: e.target.value }))}
                        placeholder="e.g. Smoky Party Jollof · Cast-Iron Service"
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy || uploadingTarget === 'editor-asset'}
                    className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010] disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {editingAssetId ? 'Save Changes Live' : 'Publish Asset Live'}
                  </button>
                </form>
              )}

              {/* Brand Logos (Light Header & Dark Footer) */}
              <div>
                <h2 className="font-display text-lg font-semibold sm:text-xl">
                  Brand Logos (Header &amp; Footer)
                </h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      slotKey: 'brandLogoLight' as const,
                      title: 'Header Brand Logo (Light Surface)',
                      src: activeLogoLightSrc,
                      defaultUrl: SITE_CONFIG.logoUrl,
                      darkCard: false,
                    },
                    {
                      slotKey: 'brandLogoDark' as const,
                      title: 'Footer & Dark Mode Logo',
                      src: activeLogoDarkSrc,
                      defaultUrl: SITE_CONFIG.logoDarkUrl,
                      darkCard: true,
                    },
                  ].map((logoItem) => {
                    const isOverridden = logoItem.src !== logoItem.defaultUrl;
                    const busyKey = `slot-${logoItem.slotKey}`;
                    return (
                      <div
                        key={logoItem.slotKey}
                        className="overflow-hidden rounded-2xl border border-[#191817]/10 bg-white"
                      >
                        <div
                          className={`relative flex h-28 items-center justify-center p-4 ${
                            logoItem.darkCard ? 'bg-[#191817]' : 'bg-[#FAF7F2]'
                          }`}
                        >
                          <Image
                            src={logoItem.src}
                            alt={logoItem.title}
                            width={180}
                            height={64}
                            referrerPolicy="no-referrer"
                            className="max-h-16 w-auto object-contain"
                          />
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#191817]">{logoItem.title}</span>
                            <span className="font-semibold text-[#1B4D3E]">
                              {isOverridden ? 'Custom Upload' : 'Default'}
                            </span>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                              {uploadingTarget === busyKey ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                              )}
                              Upload Logo
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  void handleQuickSlotUpload(
                                    logoItem.slotKey,
                                    logoItem.title,
                                    logoItem.title,
                                    logoItem.title,
                                    file
                                  );
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                startEditingSlot(
                                  logoItem.slotKey,
                                  logoItem.title,
                                  logoItem.src,
                                  logoItem.title,
                                  logoItem.title
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#191817]/15 px-3 py-1.5 text-xs font-semibold text-[#191817] hover:border-[#F58220]"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() => void handleResetSlotToDefault(logoItem.slotKey)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#C24D00]/25 px-2.5 py-1.5 text-xs font-semibold text-[#C24D00]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 6 Core Culinary Visual Slots */}
              <div>
                <h2 className="font-display text-lg font-semibold sm:text-xl">
                  Storefront Photography Slots (Hero &amp; Dish Showcase)
                </h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {CULINARY_SLOT_META.map((slot) => {
                    const resolved = getAssetForSlot(slot.key);
                    const isOverridden =
                      typeof resolved.src === 'string' ||
                      (slot.key === 'heroJollof' && siteSettings.heroImageUrl.length > 4);
                    const busyKey = `slot-${slot.key}`;
                    return (
                      <div
                        key={slot.key}
                        className="overflow-hidden rounded-2xl border border-[#191817]/10 bg-white"
                      >
                        <div className="relative aspect-[4/3] bg-[#191817]">
                          <SmartImage
                            src={resolved.src}
                            fallbackSrc={CULINARY_IMAGES[slot.key].src}
                            alt={resolved.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#191817]">{slot.label}</span>
                            <span className="font-semibold text-[#1B4D3E]">
                              {isOverridden ? 'Custom' : 'Default'}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#57514B]">{slot.hint}</p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F58220] px-3 py-1.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]">
                              {uploadingTarget === busyKey ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              Upload / Swap
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  void handleQuickSlotUpload(
                                    slot.key,
                                    slot.label,
                                    resolved.alt,
                                    resolved.caption,
                                    file
                                  );
                                  e.target.value = '';
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                startEditingSlot(
                                  slot.key,
                                  slot.label,
                                  typeof resolved.src === 'string' ? resolved.src : '',
                                  resolved.alt,
                                  resolved.caption
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#191817]/15 px-3 py-1.5 text-xs font-semibold text-[#191817] hover:border-[#F58220]"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>

                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() => void handleResetSlotToDefault(slot.key)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#C24D00]/25 px-2.5 py-1.5 text-xs font-semibold text-[#C24D00]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Registered Asset Library */}
              {managedAssets.length > 0 && (
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6">
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Saved Media Library ({managedAssets.length})
                  </h2>
                  <div className="mt-3 divide-y divide-[#191817]/10">
                    {managedAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#191817]/10 bg-[#191817]">
                            <Image
                              src={asset.imageUrl}
                              alt={asset.altText}
                              fill
                              sizes="64px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#191817]">
                              {asset.title}{' '}
                              <span className="font-mono-tabular text-[11px] text-[#C24D00]">
                                ({asset.slotKey})
                              </span>
                            </p>
                            <p className="truncate text-[11px] text-[#57514B]">
                              {shortUrlPreview(asset.imageUrl)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditingAsset(asset)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#191817]/15 px-2.5 py-1.5 text-xs font-semibold hover:border-[#F58220]"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleAsset(asset.id, !asset.active)}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                              asset.active
                                ? 'bg-[#1B4D3E]/10 text-[#1B4D3E]'
                                : 'bg-[#F2ECE4] text-[#57514B]'
                            }`}
                          >
                            {asset.active ? 'Active' : 'Disabled'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAsset(asset.id)}
                            aria-label={`Delete ${asset.title}`}
                            className="rounded-md border border-[#C24D00]/25 p-1.5 text-[#C24D00] hover:bg-[#F58220]/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. MENUS & PRICING */}
          {activeSection === 'menus' && (
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Menus &amp; Tier Pricing
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Adjust Naira per-guest ranges or add &amp; edit Item 7 dishes on the live site.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingDish(null);
                    setDishEditorOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#191817] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]"
                >
                  {dishEditorOpen ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Close Dish Editor
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 text-[#F58220]" />
                      Add New Dish
                    </>
                  )}
                </button>
              </div>

              <form
                onSubmit={handleSaveSiteSettings}
                className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Live Per-Guest Naira Pricing
                  </h2>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F58220] px-3.5 py-2 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Update Live Rates
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-3.5 sm:p-4">
                    <p className="text-xs font-semibold text-[#C24D00]">Classic Item 7</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-[#57514B]">Min (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.classicMinNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              classicMinNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#57514B]">Max (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.classicMaxNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              classicMaxNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-3.5 sm:p-4">
                    <p className="text-xs font-semibold text-[#C24D00]">Premium Owambe</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-[#57514B]">Min (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.premiumMinNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              premiumMinNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#57514B]">Max (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.premiumMaxNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              premiumMaxNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-3.5 sm:p-4">
                    <p className="text-xs font-semibold text-[#C24D00]">VVIP Sovereign</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-[#57514B]">Min (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.vvipMinNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              vvipMinNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#57514B]">Max (₦)</label>
                        <input
                          type="number"
                          min={1000}
                          value={settingsDraft.vvipMaxNgn}
                          onChange={(e) =>
                            setSettingsDraft((p) => ({
                              ...p,
                              vvipMaxNgn: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full rounded border border-[#191817]/15 bg-white px-2.5 py-1.5 font-mono-tabular text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              {dishEditorOpen && (
                <form
                  ref={dishFormRef}
                  onSubmit={handleSaveDish}
                  className="grid gap-4 rounded-2xl border border-[#F58220]/45 bg-white p-4 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold sm:text-xl">
                      {editingDish ? `Editing: ${editingDish.name}` : 'Add New Menu Dish'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDish(null);
                        setDishEditorOpen(false);
                      }}
                      className="text-xs font-semibold text-[#57514B] hover:text-[#191817]"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold">Dish Name</label>
                      <input
                        type="text"
                        required
                        value={dishForm.name}
                        onChange={(e) => setDishForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="e.g. Smokey Firewood Party Jollof"
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Category</label>
                      <select
                        value={dishForm.categoryId}
                        onChange={(e) =>
                          setDishForm((p) => ({
                            ...p,
                            categoryId: e.target.value as MenuCategoryId,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        {MENU_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Tier</label>
                      <select
                        value={dishForm.tier}
                        onChange={(e) =>
                          setDishForm((p) => ({ ...p, tier: e.target.value as PackageTier }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        <option value="Classic">Classic</option>
                        <option value="Premium">Premium</option>
                        <option value="VVIP">VVIP</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold">Description</label>
                    <textarea
                      required
                      rows={2}
                      value={dishForm.description}
                      onChange={(e) => setDishForm((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Ingredients, preparation style, and presentation..."
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold">Spice Calibration</label>
                      <input
                        type="text"
                        required
                        value={dishForm.spiceNote}
                        onChange={(e) =>
                          setDishForm((p) => ({ ...p, spiceNote: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Pairing Hint</label>
                      <input
                        type="text"
                        value={dishForm.pairingHint}
                        onChange={(e) =>
                          setDishForm((p) => ({ ...p, pairingHint: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Sort Order</label>
                      <input
                        type="number"
                        value={dishForm.sortOrder}
                        onChange={(e) =>
                          setDishForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 self-start rounded-lg bg-[#191817] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {editingDish ? 'Save Dish Changes' : 'Publish Dish Live'}
                  </button>
                </form>
              )}

              <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6">
                <h2 className="font-display text-lg font-semibold sm:text-xl">
                  All Storefront Dishes ({allMenuDishes.length})
                </h2>
                <div className="mt-3 divide-y divide-[#191817]/10">
                  {allMenuDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#191817]">
                          {dish.name}{' '}
                          <span className="text-xs font-medium text-[#C24D00]">· {dish.tier}</span>
                        </p>
                        <p className="text-[11px] text-[#57514B] sm:text-xs">
                          {dish.categoryId} · {dish.spiceNote}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDish(dish);
                            setDishForm({
                              name: dish.name,
                              categoryId: dish.categoryId,
                              description: dish.description,
                              tier: dish.tier,
                              spiceNote: dish.spiceNote,
                              pairingHint: dish.pairingHint,
                              active: dish.active,
                              sortOrder: dish.sortOrder,
                            });
                            setDishEditorOpen(true);
                            window.setTimeout(
                              () => dishFormRef.current?.scrollIntoView({ behavior: 'smooth' }),
                              60
                            );
                          }}
                          className="rounded-md border border-[#191817]/15 px-3 py-1.5 text-xs font-semibold hover:border-[#F58220]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleDish(dish)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                            dish.active
                              ? 'bg-[#1B4D3E]/10 text-[#1B4D3E]'
                              : 'bg-[#F2ECE4] text-[#57514B]'
                          }`}
                        >
                          {dish.active ? 'Visible' : 'Hidden'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. EVENT PORTFOLIO */}
          {activeSection === 'portfolio' && (
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Event Portfolio Manager
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Publish Lagos weddings, corporate summits, and Owambes with custom event photos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingCase(null);
                    setCaseEditorOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  {caseEditorOpen ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Close Case Editor
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Event Case
                    </>
                  )}
                </button>
              </div>

              {caseEditorOpen && (
                <form
                  ref={caseFormRef}
                  onSubmit={handleSavePortfolioCase}
                  className="grid gap-4 rounded-2xl border border-[#F58220]/45 bg-white p-4 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold sm:text-xl">
                      {editingCase ? 'Edit Case Study' : 'Add Portfolio Case Study'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCase(null);
                        setCaseEditorOpen(false);
                      }}
                      className="text-xs font-semibold text-[#57514B]"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold">Event Title</label>
                      <input
                        type="text"
                        required
                        value={caseForm.title}
                        onChange={(e) => setCaseForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="e.g. Ikoyi Yacht Club Gala"
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Event Type</label>
                      <select
                        value={caseForm.eventType}
                        onChange={(e) =>
                          setCaseForm((p) => ({
                            ...p,
                            eventType: e.target.value as PortfolioCaseStudy['eventType'],
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        <option value="Wedding">Wedding</option>
                        <option value="Corporate">Corporate</option>
                        <option value="Owambe">Owambe</option>
                        <option value="Private Dinner">Private Dinner</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Guests Served</label>
                      <input
                        type="number"
                        min={1}
                        value={caseForm.guestsServed}
                        onChange={(e) =>
                          setCaseForm((p) => ({ ...p, guestsServed: Number(e.target.value) }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold">Lagos Neighborhood Hub</label>
                      <select
                        value={caseForm.locationSlug}
                        onChange={(e) => {
                          const slug = e.target.value;
                          const matched = locations.find((l) => l.slug === slug);
                          setCaseForm((p) => ({
                            ...p,
                            locationSlug: slug,
                            locationName: matched?.name || p.locationName,
                          }));
                        }}
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        {locations.map((loc) => (
                          <option key={loc.slug} value={loc.slug}>
                            {loc.name} ({loc.cluster})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Service Window</label>
                      <input
                        type="text"
                        value={caseForm.serviceWindow}
                        onChange={(e) =>
                          setCaseForm((p) => ({ ...p, serviceWindow: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Fallback Image Slot</label>
                      <select
                        value={caseForm.imageKey}
                        onChange={(e) =>
                          setCaseForm((p) => ({
                            ...p,
                            imageKey: e.target.value as CulinaryImageKey,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      >
                        {CULINARY_SLOT_META.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Upload Event Photo + Pick from Library */}
                  <div className="rounded-xl border border-dashed border-[#F58220]/50 bg-[#FAF7F2] p-3.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                        {uploadingTarget === 'case-photo' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                        )}
                        Upload Event Photo
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void handleFileUpload(file, 'case-photo', (imageUrl) => {
                              setCaseForm((p) => ({ ...p, imageUrl }));
                            });
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {managedAssets.length > 0 && (
                        <select
                          aria-label="Pick from saved assets"
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              setCaseForm((p) => ({ ...p, imageUrl: e.target.value }));
                            }
                          }}
                          className="rounded-lg border border-[#191817]/15 bg-white px-3 py-2 text-xs"
                        >
                          <option value="">Or pick from Media Library...</option>
                          {managedAssets.map((a) => (
                            <option key={a.id} value={a.imageUrl}>
                              {a.title} ({a.slotKey})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <input
                      type="text"
                      value={caseForm.imageUrl}
                      onChange={(e) => setCaseForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      placeholder="Optional uploaded photo or https://... URL"
                      className="mt-2.5 w-full rounded-lg border border-[#191817]/15 bg-white px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold">
                        Menu Highlights (comma separated)
                      </label>
                      <input
                        type="text"
                        value={caseForm.menuHighlightsText}
                        onChange={(e) =>
                          setCaseForm((p) => ({ ...p, menuHighlightsText: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Client Outcome Quote</label>
                      <input
                        type="text"
                        required
                        value={caseForm.outcomeQuote}
                        onChange={(e) =>
                          setCaseForm((p) => ({ ...p, outcomeQuote: e.target.value }))
                        }
                        placeholder="Summary of execution speed and guest feedback..."
                        className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Portfolio Study Live
                  </button>
                </form>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {portfolioStudies.map((study) => {
                  const previewImg = getAssetForSlot(study.imageKey, study.imageUrl);
                  return (
                    <div
                      key={study.id}
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#191817]/10 bg-white"
                    >
                      <div>
                        <div className="relative aspect-[16/9] w-full bg-[#191817]">
                          <SmartImage
                            src={previewImg.src}
                            fallbackSrc={previewImg.fallbackSrc}
                            alt={study.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="p-4 sm:p-5">
                          <p className="text-xs font-semibold text-[#C24D00]">
                            {study.eventType} · {study.locationName} ·{' '}
                            <span className="font-mono-tabular">{study.guestsServed} guests</span>
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold">{study.title}</h3>
                          <p className="mt-1.5 text-xs text-[#57514B]">{study.outcomeQuote}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#191817]/10 px-4 py-3 text-xs sm:px-5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openCaseEditorForArea(study)}
                            className="inline-flex items-center gap-1 font-semibold text-[#C24D00] hover:underline"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit Event
                          </button>
                          <span className="text-[#57514B]">
                            {study.isCustomOverride ? 'CMS Live' : 'Static Baseline'}
                          </span>
                        </div>

                        {confirmDeleteCaseId === study.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeletePortfolioCase(study.id, study.title)}
                              className="rounded-md bg-[#C24D00] px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCaseId(null)}
                              className="text-[11px] font-semibold text-[#57514B]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCaseId(study.id)}
                            aria-label={`Delete ${study.title}`}
                            className="inline-flex items-center gap-1 text-[#C24D00] hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. LAGOS HUBS, DESIGN CLASSIFICATION STYLES, IMAGES & EVENTS */}
          {activeSection === 'locations' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Lagos Neighborhood Hubs ({locations.length})
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Assign curated design classification styles, upload hub hero images, manage
                    area events, or add and delete hubs live.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteLocSlug(null);
                    setNewAreaOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  {newAreaOpen ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Back to Area Editor
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add New Area
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                {/* Area Selector Rail / List */}
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 lg:col-span-4">
                  <input
                    type="text"
                    value={locSearch}
                    onChange={(e) => setLocSearch(e.target.value)}
                    placeholder={`Filter ${locations.length} Lagos areas...`}
                    className="w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:block lg:max-h-[560px] lg:space-y-1 lg:overflow-y-auto">
                    {filteredLocations.map((loc) => {
                      const styleCfg = getHubDesignSystemConfig(
                        resolveHubDesignSystem(loc),
                        loc.cluster
                      );
                      return (
                        <button
                          key={loc.slug}
                          type="button"
                          onClick={() => handleSelectLocation(loc.slug)}
                          className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-xs font-semibold lg:w-full ${
                            !newAreaOpen && activeLocationObj.slug === loc.slug
                              ? 'bg-[#191817] text-[#FAF7F2]'
                              : 'bg-[#F2ECE4] text-[#57514B] hover:text-[#191817] lg:bg-transparent lg:hover:bg-[#F2ECE4]'
                          }`}
                        >
                          <span className="truncate">{loc.name}</span>
                          <span className="flex items-center gap-1.5 text-[10px]">
                            <span className="opacity-75">{styleCfg.shortLabel}</span>
                            {locationOverridesMap[loc.slug] && (
                              <span className="font-bold text-[#F58220]">LIVE</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Add New Area Form OR Edit Selected Hub + Events in Area */}
                <div className="space-y-5 lg:col-span-8">
                  {newAreaOpen ? (
                    <form
                      onSubmit={handleCreateLocation}
                      className="grid gap-4 rounded-2xl border border-[#F58220]/45 bg-white p-4 sm:p-6"
                    >
                      <div className="flex items-center justify-between border-b border-[#191817]/10 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-[#C24D00]">
                            New Lagos Catering Hub
                          </p>
                          <h2 className="font-display text-lg font-semibold sm:text-xl">
                            Create New Area Page
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNewAreaOpen(false)}
                          className="text-xs font-semibold text-[#57514B]"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold">Area / Neighborhood Name</label>
                          <input
                            type="text"
                            required
                            value={newAreaForm.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewAreaForm((p) => ({
                                ...p,
                                name: val,
                                slug: slugifyId(val, 'lagos-hub'),
                              }));
                            }}
                            placeholder="e.g. Ikate Lekki, Ogudu GRA, Abule Egba"
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold">URL Slug Preview</label>
                          <input
                            type="text"
                            required
                            value={newAreaForm.slug}
                            onChange={(e) =>
                              setNewAreaForm((p) => ({
                                ...p,
                                slug: slugifyId(e.target.value, 'lagos-hub'),
                              }))
                            }
                            placeholder="ikate-lekki"
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold">Lagos Corridor Cluster</label>
                          <select
                            value={newAreaForm.cluster}
                            onChange={(e) => {
                              const cluster = e.target.value as LocationCluster;
                              setNewAreaForm((p) => ({
                                ...p,
                                cluster,
                                designSystem: getDefaultDesignSystemForCluster(cluster),
                              }));
                            }}
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          >
                            {LOCATION_CLUSTERS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold">
                            Curated Design System Classification
                          </label>
                          <select
                            value={newAreaForm.designSystem}
                            onChange={(e) =>
                              setNewAreaForm((p) => ({
                                ...p,
                                designSystem: e.target.value as HubDesignSystemKey,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          >
                            {HUB_DESIGN_SYSTEM_KEYS.map((k) => (
                              <option key={k} value={k}>
                                {HUB_DESIGN_SYSTEMS[k].name} ({HUB_DESIGN_SYSTEMS[k].classificationBasis})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Upload Area Hero Image */}
                      <div className="rounded-xl border border-dashed border-[#F58220]/50 bg-[#FAF7F2] p-3.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                            {uploadingTarget === 'new-area-hero' ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                            )}
                            Upload Area Hero Photo
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                void handleFileUpload(file, 'new-area-hero', (url) => {
                                  setNewAreaForm((p) => ({ ...p, heroImageUrl: url }));
                                });
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <span className="text-[11px] text-[#57514B]">
                            {newAreaForm.heroImageUrl
                              ? shortUrlPreview(newAreaForm.heroImageUrl)
                              : 'Optional — uses cluster culinary default if left blank'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold">Hero Headline</label>
                        <input
                          type="text"
                          value={newAreaForm.heroHeadline}
                          onChange={(e) =>
                            setNewAreaForm((p) => ({ ...p, heroHeadline: e.target.value }))
                          }
                          placeholder={`Elevated Item 7 & Live Party Catering in ${newAreaForm.name || 'Lagos'}.`}
                          className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold">
                            Landmark Venues &amp; Corridors (comma separated)
                          </label>
                          <input
                            type="text"
                            value={newAreaForm.landmarkVenuesText}
                            onChange={(e) =>
                              setNewAreaForm((p) => ({ ...p, landmarkVenuesText: e.target.value }))
                            }
                            placeholder="e.g. Kusenla Road, Spar Axis, Ikate Roundabout"
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold">Recommended Tier</label>
                          <select
                            value={newAreaForm.recommendedTier}
                            onChange={(e) =>
                              setNewAreaForm((p) => ({
                                ...p,
                                recommendedTier: e.target.value as PackageTier,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          >
                            <option value="Classic">Classic</option>
                            <option value="Premium">Premium</option>
                            <option value="VVIP">VVIP</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold">Local Intro Copy</label>
                        <textarea
                          rows={2}
                          value={newAreaForm.localIntro}
                          onChange={(e) =>
                            setNewAreaForm((p) => ({ ...p, localIntro: e.target.value }))
                          }
                          placeholder="Describe catering presence, halls, and estate expectations in this area..."
                          className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                      >
                        <Plus className="h-4 w-4" />
                        Create &amp; Publish Area Live
                      </button>
                    </form>
                  ) : (
                    <>
                      <form
                        onSubmit={handleSaveLocationOverride}
                        className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#191817]/10 pb-3">
                          <div>
                            <p className="font-mono-tabular text-xs text-[#C24D00]">
                              /catering/{activeLocationObj.slug}
                            </p>
                            <h2 className="font-display text-lg font-semibold sm:text-xl">
                              Edit {activeLocationObj.name} Hub
                            </h2>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              href={`/catering/${activeLocationObj.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#191817]/15 px-3 py-1.5 text-xs font-semibold text-[#1B4D3E] hover:border-[#1B4D3E]"
                            >
                              Open Page
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>

                            {confirmDeleteLocSlug === activeLocationObj.slug ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleDeleteLocation(
                                      activeLocationObj.slug,
                                      activeLocationObj.name
                                    )
                                  }
                                  className="rounded-lg bg-[#C24D00] px-3 py-1.5 text-xs font-bold text-white"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLocSlug(null)}
                                  className="text-xs font-semibold text-[#57514B]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLocSlug(activeLocationObj.slug)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#C24D00]/25 px-3 py-1.5 text-xs font-semibold text-[#C24D00] hover:bg-[#F58220]/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete Area
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Curated Design System Classification Selector */}
                        <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-3.5 sm:p-4">
                          <label className="block text-xs font-semibold text-[#191817]">
                            Hub Design Classification System
                          </label>
                          <p className="mt-0.5 text-[11px] text-[#57514B]">
                            Integrates architectural typography, grid surfaces, and color grammar across this area’s landing page and directory card.
                          </p>
                          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            {HUB_DESIGN_SYSTEM_KEYS.map((key) => {
                              const cfg = HUB_DESIGN_SYSTEMS[key];
                              const selected = locForm.designSystem === key;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => setLocForm((p) => ({ ...p, designSystem: key }))}
                                  className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                                    selected
                                      ? 'border-[#F58220] bg-white ring-1 ring-[#F58220]'
                                      : 'border-[#191817]/12 bg-white/60 hover:bg-white'
                                  }`}
                                >
                                  <span
                                    className="mt-0.5 flex h-5 w-5 shrink-0 overflow-hidden rounded border border-black/15"
                                    style={{ backgroundColor: cfg.swatchHex }}
                                  >
                                    <span
                                      className="h-full w-1/2"
                                      style={{ backgroundColor: cfg.swatchSecondaryHex }}
                                    />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-xs font-semibold text-[#191817]">
                                      {cfg.name}
                                    </span>
                                    <span className="block truncate text-[10px] text-[#57514B]">
                                      {cfg.classificationBasis}
                                    </span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Custom Area Hero Image Upload */}
                        <div className="rounded-xl border border-dashed border-[#F58220]/50 bg-[#FAF7F2] p-3.5">
                          <label className="block text-xs font-semibold text-[#191817]">
                            Area Showcase / Hero Image
                          </label>
                          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-[#191817]/15 bg-[#191817]">
                              {(() => {
                                const slotFallback =
                                  locForm.cluster === 'Island Luxury & Corporate'
                                    ? 'owambeHospitality'
                                    : locForm.cluster === 'Mainland Prime & Owambe'
                                      ? 'heroJollof'
                                      : locForm.cluster === 'West & Commercial Mainland'
                                        ? 'traditionalSwallow'
                                        : 'asunGrill';
                                const resolvedHero = getAssetForSlot(
                                  slotFallback,
                                  locForm.heroImageUrl
                                );
                                return (
                                  <SmartImage
                                    src={resolvedHero.src}
                                    fallbackSrc={resolvedHero.fallbackSrc}
                                    alt={`${locForm.name} preview`}
                                    fill
                                    sizes="128px"
                                    className="object-cover"
                                  />
                                );
                              })()}
                            </div>

                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                                  {uploadingTarget === 'loc-hero' ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                                  )}
                                  Upload Area Photo
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      void handleFileUpload(file, 'loc-hero', (url) => {
                                        setLocForm((p) => ({ ...p, heroImageUrl: url }));
                                      });
                                      e.target.value = '';
                                    }}
                                  />
                                </label>

                                {managedAssets.length > 0 && (
                                  <select
                                    aria-label="Pick hub hero photo from Media Library"
                                    value=""
                                    onChange={(e) => {
                                      if (e.target.value) {
                                        setLocForm((p) => ({ ...p, heroImageUrl: e.target.value }));
                                      }
                                    }}
                                    className="rounded-lg border border-[#191817]/15 bg-white px-2.5 py-1.5 text-xs"
                                  >
                                    <option value="">Or pick from Library...</option>
                                    {managedAssets.map((a) => (
                                      <option key={a.id} value={a.imageUrl}>
                                        {a.title}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                {locForm.heroImageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setLocForm((p) => ({ ...p, heroImageUrl: '' }))}
                                    className="text-xs font-semibold text-[#C24D00] hover:underline"
                                  >
                                    Reset to Default
                                  </button>
                                )}
                              </div>
                              <input
                                type="text"
                                value={locForm.heroImageUrl}
                                onChange={(e) =>
                                  setLocForm((p) => ({ ...p, heroImageUrl: e.target.value }))
                                }
                                placeholder="Uploaded image data or paste https://... URL"
                                className="w-full rounded-lg border border-[#191817]/15 bg-white px-3 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold">Area Display Name</label>
                            <input
                              type="text"
                              required
                              value={locForm.name}
                              onChange={(e) => setLocForm((p) => ({ ...p, name: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold">Region Cluster</label>
                            <select
                              value={locForm.cluster}
                              onChange={(e) =>
                                setLocForm((p) => ({
                                  ...p,
                                  cluster: e.target.value as LocationCluster,
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            >
                              {LOCATION_CLUSTERS.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold">Hero Headline</label>
                          <input
                            type="text"
                            required
                            value={locForm.heroHeadline}
                            onChange={(e) =>
                              setLocForm((p) => ({ ...p, heroHeadline: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold">Local Intro Copy</label>
                          <textarea
                            rows={3}
                            required
                            value={locForm.localIntro}
                            onChange={(e) =>
                              setLocForm((p) => ({ ...p, localIntro: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold">
                            Landmark Venues &amp; Axes Served (comma separated)
                          </label>
                          <input
                            type="text"
                            value={locForm.landmarkVenuesText}
                            onChange={(e) =>
                              setLocForm((p) => ({ ...p, landmarkVenuesText: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold">
                              Recommended Package Name
                            </label>
                            <input
                              type="text"
                              required
                              value={locForm.recommendedPackageName}
                              onChange={(e) =>
                                setLocForm((p) => ({
                                  ...p,
                                  recommendedPackageName: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold">Recommended Tier</label>
                            <select
                              value={locForm.recommendedTier}
                              onChange={(e) =>
                                setLocForm((p) => ({
                                  ...p,
                                  recommendedTier: e.target.value as PackageTier,
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            >
                              <option value="Classic">Classic</option>
                              <option value="Premium">Premium</option>
                              <option value="VVIP">VVIP</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold">
                            Logistics &amp; Gate-Pass Note
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={locForm.logisticsNote}
                            onChange={(e) =>
                              setLocForm((p) => ({ ...p, logisticsNote: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold">Local FAQ Question</label>
                            <input
                              type="text"
                              value={locForm.faqQuestion}
                              onChange={(e) =>
                                setLocForm((p) => ({ ...p, faqQuestion: e.target.value }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold">Local FAQ Answer</label>
                            <input
                              type="text"
                              value={locForm.faqAnswer}
                              onChange={(e) =>
                                setLocForm((p) => ({ ...p, faqAnswer: e.target.value }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold">
                              Verified Client Testimonial Quote
                            </label>
                            <input
                              type="text"
                              value={locForm.testimonialQuote}
                              onChange={(e) =>
                                setLocForm((p) => ({ ...p, testimonialQuote: e.target.value }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold">Testimonial Author</label>
                            <input
                              type="text"
                              value={locForm.testimonialAuthor}
                              onChange={(e) =>
                                setLocForm((p) => ({ ...p, testimonialAuthor: e.target.value }))
                              }
                              className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Publish {locForm.name} Updates
                        </button>
                      </form>

                      {/* Events Done in This Area — Direct Edit / Add / Delete */}
                      <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-[#191817]">
                              Events Served in {activeLocationObj.name}
                            </h3>
                            <p className="text-xs text-[#57514B]">
                              Edit, upload new photos, or delete completed events showcased on this
                              hub page.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openCaseEditorForArea(undefined, activeLocationObj)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#191817] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#F58220]" />
                            Add Event in {activeLocationObj.name}
                          </button>
                        </div>

                        {(() => {
                          const areaCases = portfolioStudies.filter(
                            (p) =>
                              p.locationSlug === activeLocationObj.slug ||
                              p.locationName.toLowerCase() === activeLocationObj.name.toLowerCase()
                          );
                          if (areaCases.length === 0) {
                            return (
                              <p className="mt-4 rounded-xl border border-dashed border-[#191817]/15 bg-[#FAF7F2] p-4 text-xs text-[#57514B]">
                                No events linked specifically to {activeLocationObj.name} yet. Click{' '}
                                <span className="font-semibold text-[#191817]">
                                  Add Event in {activeLocationObj.name}
                                </span>{' '}
                                above to showcase completed events on this area page.
                              </p>
                            );
                          }
                          return (
                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                              {areaCases.map((study) => {
                                const thumb = getAssetForSlot(study.imageKey, study.imageUrl);
                                return (
                                  <div
                                    key={study.id}
                                    className="flex flex-col justify-between rounded-xl border border-[#191817]/12 bg-[#FAF7F2] p-3.5"
                                  >
                                    <div className="flex items-start gap-3">
                                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-[#191817]">
                                        <SmartImage
                                          src={thumb.src}
                                          fallbackSrc={thumb.fallbackSrc}
                                          alt={study.title}
                                          fill
                                          sizes="80px"
                                          className="object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-[11px] font-semibold text-[#C24D00]">
                                          {study.eventType} · {study.guestsServed} guests
                                        </p>
                                        <p className="truncate font-display text-sm font-semibold text-[#191817]">
                                          {study.title}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between border-t border-[#191817]/10 pt-2.5 text-xs">
                                      <button
                                        type="button"
                                        onClick={() => openCaseEditorForArea(study)}
                                        className="inline-flex items-center gap-1 font-semibold text-[#191817] hover:text-[#C24D00]"
                                      >
                                        <Pencil className="h-3 w-3" />
                                        Edit / Photo
                                      </button>

                                      {confirmDeleteCaseId === study.id ? (
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                              void handleDeletePortfolioCase(study.id, study.title)
                                            }
                                            className="rounded bg-[#C24D00] px-2 py-0.5 text-[10px] font-bold text-white"
                                          >
                                            Confirm
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteCaseId(null)}
                                            className="text-[10px] font-semibold text-[#57514B]"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteCaseId(study.id)}
                                          className="inline-flex items-center gap-1 text-[#C24D00] hover:underline"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 6. SITE & HERO CONFIG + PASSCODE */}
          {activeSection === 'settings' && (
            <div className="space-y-6 sm:space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Site, Hero &amp; Passcode Settings
                </h1>
                <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                  Control homepage headline, hero image, brand logos, WhatsApp number, and admin
                  passcode.
                </p>
              </div>

              <form
                onSubmit={handleSaveSiteSettings}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-4 sm:gap-5 sm:p-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Brand Name</label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.brandName}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, brandName: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Hero Eyebrow Label</label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.heroEyebrow}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, heroEyebrow: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Homepage Hero Headline (H1)</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.heroHeadline}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroHeadline: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Homepage Hero Subheadline</label>
                  <textarea
                    rows={3}
                    required
                    value={settingsDraft.heroSubheadline}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroSubheadline: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                {/* Inline Upload Controls for Hero Image + Light Logo + Dark Logo */}
                <div className="grid gap-4 rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold">Homepage Hero Photo</label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                        {uploadingTarget === 'cfg-hero' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                        )}
                        Upload Hero
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void handleFileUpload(file, 'cfg-hero', (url) => {
                              setSettingsDraft((p) => ({ ...p, heroImageUrl: url }));
                            });
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {settingsDraft.heroImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft((p) => ({ ...p, heroImageUrl: '' }))
                          }
                          className="text-[11px] font-semibold text-[#C24D00]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={settingsDraft.heroImageUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, heroImageUrl: e.target.value }))
                      }
                      placeholder="Default or uploaded image"
                      className="mt-2 w-full rounded-lg border border-[#191817]/15 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold">Header Logo (Light)</label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                        {uploadingTarget === 'cfg-logo-light' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                        )}
                        Upload Logo
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void handleFileUpload(
                              file,
                              'cfg-logo-light',
                              (url) => {
                                setSettingsDraft((p) => ({ ...p, logoLightUrl: url }));
                              },
                              true
                            );
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {settingsDraft.logoLightUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft((p) => ({ ...p, logoLightUrl: '' }))
                          }
                          className="text-[11px] font-semibold text-[#C24D00]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={settingsDraft.logoLightUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, logoLightUrl: e.target.value }))
                      }
                      placeholder="Default transparent PNG"
                      className="mt-2 w-full rounded-lg border border-[#191817]/15 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold">Footer Logo (Dark)</label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#191817] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817]">
                        {uploadingTarget === 'cfg-logo-dark' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-[#F58220]" />
                        )}
                        Upload Logo
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            void handleFileUpload(
                              file,
                              'cfg-logo-dark',
                              (url) => {
                                setSettingsDraft((p) => ({ ...p, logoDarkUrl: url }));
                              },
                              true
                            );
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {settingsDraft.logoDarkUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft((p) => ({ ...p, logoDarkUrl: '' }))
                          }
                          className="text-[11px] font-semibold text-[#C24D00]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={settingsDraft.logoDarkUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, logoDarkUrl: e.target.value }))
                      }
                      placeholder="Default dark logo"
                      className="mt-2 w-full rounded-lg border border-[#191817]/15 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">
                      WhatsApp Business Number (Digits Only)
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, whatsappNumber: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Display Phone Number</label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.phoneDisplay}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, phoneDisplay: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Bookings Email</label>
                    <input
                      type="email"
                      required
                      value={settingsDraft.bookingsEmail}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, bookingsEmail: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={settingsDraft.corporateEmail}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, corporateEmail: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold">
                    Pre-Footer Booking Availability Banner
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.bookingBannerText}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, bookingBannerText: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Dispatch Hubs Summary</label>
                    <input
                      type="text"
                      value={settingsDraft.dispatchHubs}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, dispatchHubs: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Operating Hours</label>
                    <input
                      type="text"
                      value={settingsDraft.operatingHours}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, operatingHours: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  <Save className="h-4 w-4" />
                  Publish Site Config Live
                </button>
              </form>

              <form
                onSubmit={handleRotatePasscode}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6"
              >
                <div>
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Change Admin Access Passcode
                  </h2>
                  <p className="mt-1 text-xs text-[#57514B]">
                    {authStatus.envManaged
                      ? 'ADMIN_PASSCODE is currently set in environment secrets.'
                      : 'Update the shared passcode used to unlock /admin and /.admin.'}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold">Current Passcode</label>
                    <input
                      type="password"
                      required
                      disabled={authStatus.envManaged}
                      value={currentPasscode}
                      onChange={(e) => setCurrentPasscode(e.target.value)}
                      placeholder="Current passcode"
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-xs disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">New Passcode</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      maxLength={64}
                      disabled={authStatus.envManaged}
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="Min 4 characters"
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-xs disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Confirm New Passcode</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      maxLength={64}
                      disabled={authStatus.envManaged}
                      value={confirmNewPasscode}
                      onChange={(e) => setConfirmNewPasscode(e.target.value)}
                      placeholder="Repeat new passcode"
                      className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 font-mono-tabular text-xs disabled:opacity-50"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy || authStatus.envManaged}
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#191817] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817] disabled:opacity-50"
                >
                  <KeyRound className="h-4 w-4 text-[#F58220]" />
                  Update Admin Passcode
                </button>
              </form>
            </div>
          )}

          {/* 7. LEADS & INQUIRIES */}
          {activeSection === 'inquiries' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    Leads, Quotes &amp; B2B Inquiries
                  </h1>
                  <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                    Live feed of quotes, tasting requests, and planner onboarding inquiries.
                  </p>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {(['all', 'new', 'contacted', 'confirmed', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryFilter(status)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
                        inquiryFilter === status
                          ? 'bg-[#F58220] font-bold text-[#191817]'
                          : 'border border-[#191817]/12 bg-white text-[#57514B]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-10 text-center text-xs text-[#57514B] sm:text-sm">
                  No inquiries matching this filter.
                </div>
              ) : (
                <div className="space-y-3.5 sm:space-y-4">
                  {filteredInquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className="rounded-2xl border border-[#191817]/10 bg-white p-4 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
                            <span className="font-semibold uppercase text-[#C24D00]">
                              {inq.inquiryType.replace('_', ' ')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#57514B]">
                              {formatInquiryDate(inq.createdAt)}
                            </span>
                          </div>
                          <h2 className="mt-1 font-display text-lg font-semibold sm:text-xl">
                            {inq.contactName || inq.organization || 'Guest Quote Inquiry'} —{' '}
                            {inq.eventType}
                          </h2>
                          <p className="mt-1 text-xs text-[#57514B] sm:text-sm">
                            {inq.cityName || 'Lagos'} · {inq.guestCount.toLocaleString()} guests ·{' '}
                            {inq.tier} Tier · {inq.serviceStyle}
                            {inq.eventDate ? ` · Date: ${inq.eventDate}` : ''}
                            {inq.venueHint ? ` · Venue: ${inq.venueHint}` : ''}
                          </p>
                          {(inq.contactPhone || inq.organization) && (
                            <p className="mt-1 font-mono-tabular text-xs text-[#191817]">
                              {inq.contactPhone} {inq.organization ? `· ${inq.organization}` : ''}
                            </p>
                          )}
                          {inq.selectedSides.length > 0 && (
                            <p className="mt-2 text-xs text-[#57514B]">
                              <span className="font-semibold text-[#191817]">Sides:</span>{' '}
                              {inq.selectedSides.join(' · ')}
                            </p>
                          )}
                          {inq.notes && (
                            <p className="mt-1 text-xs text-[#57514B]">
                              <span className="font-semibold text-[#191817]">Notes:</span>{' '}
                              {inq.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-start gap-2 sm:items-end">
                          {inq.estimatedMinNgn > 0 && (
                            <p className="font-mono-tabular text-sm font-bold text-[#191817]">
                              {formatNaira(inq.estimatedMinNgn)} – {formatNaira(inq.estimatedMaxNgn)}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                void handleUpdateInquiryStatus(
                                  inq.id,
                                  e.target.value as StoredInquiry['status']
                                )
                              }
                              aria-label="Update inquiry status"
                              className="rounded-md border border-[#191817]/15 bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-semibold"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="archived">Archived</option>
                            </select>

                            <a
                              href={buildWhatsAppUrl(
                                `Hello ${inq.contactName || 'there'}! Following up from Chop Express regarding your ${inq.eventType} in ${inq.cityName || 'Lagos'} (${inq.guestCount} guests).`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#1B4D3E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#143A2E]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Bottom Sticky Mobile Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile Admin Tabs"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#191817]/12 bg-white/95 backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: 'overview' as const, label: 'Home', icon: LayoutDashboard },
            { id: 'assets' as const, label: 'Media', icon: ImageIcon },
            { id: 'menus' as const, label: 'Menus', icon: UtensilsCrossed },
            { id: 'inquiries' as const, label: 'Leads', icon: Inbox, badge: newInquiriesCount },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateSection(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
                active ? 'text-[#C24D00]' : 'text-[#57514B]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#F58220]' : ''}`} />
              <span>{tab.label}</span>
              {'badge' in tab && typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className="absolute right-3 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F58220] px-1 font-mono-tabular text-[10px] font-bold text-[#191817]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
            activeSection === 'portfolio' ||
            activeSection === 'locations' ||
            activeSection === 'settings' ||
            mobileMoreOpen
              ? 'text-[#C24D00]'
              : 'text-[#57514B]'
          }`}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
