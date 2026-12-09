'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu as MenuIcon,
  MessageCircle,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useStorefront, type ManagedMenuDishRecord } from '@/src/context/StorefrontContext';
import { CULINARY_IMAGES, type CulinaryImageKey } from '@/src/lib/culinaryAssets';
import { formatNaira, type PackageTier } from '@/src/config/site';
import { MENU_CATEGORIES, type MenuCategoryId, type PortfolioCaseStudy } from '@/src/data/menusAndEvents';
import type { StoredInquiry } from '@/src/lib/serverStore';
import SmartImage from './SmartImage';
import BrandLogo from './BrandLogo';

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
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'assets', label: 'Media & Assets', icon: ImageIcon },
  { id: 'menus', label: 'Menus & Pricing', icon: UtensilsCrossed },
  { id: 'portfolio', label: 'Event Portfolio', icon: Briefcase },
  { id: 'locations', label: 'Lagos 26 Hubs', icon: MapPin },
  { id: 'settings', label: 'Site & Hero Config', icon: Settings },
  { id: 'inquiries', label: 'Leads & Quotes', icon: Inbox },
];

const SLOT_OPTIONS: Array<{ key: CulinaryImageKey; label: string }> = [
  { key: 'heroJollof', label: 'Hero Showcase Dish (heroJollof)' },
  { key: 'smallChops', label: 'Live Small Chops Station (smallChops)' },
  { key: 'asunGrill', label: 'Asun & Suya Charcoal Grill (asunGrill)' },
  { key: 'corporateBox', label: 'Executive Item 7 Box (corporateBox)' },
  { key: 'traditionalSwallow', label: 'Traditional Soups & Swallow (traditionalSwallow)' },
  { key: 'owambeHospitality', label: 'Lagos Owambe Hospitality (owambeHospitality)' },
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

export default function AdminDashboardClient({
  initialSection = 'overview',
}: {
  initialSection?: string;
}) {
  const router = useRouter();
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Passcode & In-Memory Bearer Token Auth State (Never stored in localStorage/sessionStorage)
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsClaim: boolean;
    envManaged: boolean;
  }>({
    loading: true,
    needsClaim: false,
    envManaged: false,
  });
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Login / First-Run Claim Inputs
  const [passcodeInput, setPasscodeInput] = useState('');
  const [claimPasscodeInput, setClaimPasscodeInput] = useState('');
  const [confirmClaimInput, setConfirmClaimInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);

  // Passcode Rotation State inside Settings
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
        setAdminToken(null);
        setAuthError('Admin session expired. Enter your passcode to unlock.');
        throw new Error('Admin session expired.');
      }
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Request failed.');
      }
      return data;
    },
    [adminToken]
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

  // Site Settings form draft
  const [settingsDraft, setSettingsDraft] = useState({
    brandName: siteSettings.brandName,
    heroEyebrow: siteSettings.heroEyebrow,
    heroHeadline: siteSettings.heroHeadline,
    heroSubheadline: siteSettings.heroSubheadline,
    heroImageUrl: siteSettings.heroImageUrl,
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

  const [newAsset, setNewAsset] = useState({
    title: '',
    slotKey: 'heroJollof' as CulinaryImageKey | 'custom',
    imageUrl: '',
    altText: '',
    caption: '',
  });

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

  const [selectedLocSlug, setSelectedLocSlug] = useState(locations[0]?.slug || 'lekki-phase-1');
  const [locSearch, setLocSearch] = useState('');
  const activeLocationObj = useMemo(
    () => locations.find((l) => l.slug === selectedLocSlug) || locations[0],
    [locations, selectedLocSlug]
  );
  const [locForm, setLocForm] = useState({
    name: activeLocationObj.name,
    heroHeadline: activeLocationObj.heroHeadline,
    localIntro: activeLocationObj.localIntro,
    recommendedPackageName: activeLocationObj.recommendedPackage.name,
    recommendedTier: activeLocationObj.recommendedPackage.tier,
    logisticsNote: activeLocationObj.logisticsNote,
    faqQuestion: activeLocationObj.localFaq.question,
    faqAnswer: activeLocationObj.localFaq.answer,
  });

  const handleSelectLocation = (slug: string) => {
    setSelectedLocSlug(slug);
    const target = locations.find((l) => l.slug === slug);
    if (target) {
      setLocForm({
        name: target.name,
        heroHeadline: target.heroHeadline,
        localIntro: target.localIntro,
        recommendedPackageName: target.recommendedPackage.name,
        recommendedTier: target.recommendedPackage.tier,
        logisticsNote: target.logisticsNote,
        faqQuestion: target.localFaq.question,
        faqAnswer: target.localFaq.answer,
      });
    }
  };

  const navigateSection = (section: AdminSection) => {
    setActiveSection(section);
    setMobileNavOpen(false);
    router.replace(section === 'overview' ? '/admin' : `/admin/${section}`);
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
      showToast('success', 'Site configuration and Naira pricing synced live to storefront.');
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

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({ kind: 'asset', data: newAsset }),
      });
      await broadcastCmsUpdate();
      setNewAsset({
        title: '',
        slotKey: 'heroJollof',
        imageUrl: '',
        altText: '',
        caption: '',
      });
      showToast('success', 'Media asset saved and live across matching storefront slots.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save asset.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAsset = async (assetId: string, nextActive: boolean) => {
    try {
      await adminFetch('/api/admin/cms', {
        method: 'POST',
        body: JSON.stringify({ kind: 'assetToggle', id: assetId, active: nextActive }),
      });
      await broadcastCmsUpdate();
      showToast('success', nextActive ? 'Asset activated.' : 'Asset deactivated (reverted to default).');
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
      showToast('success', 'Asset deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not delete asset.');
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
        spiceNote: 'Balanced warmth',
        pairingHint: '',
        active: true,
        sortOrder: 10,
      });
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
      showToast('success', `Updated ${locForm.name} landing page content in real time.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save location override.');
    } finally {
      setBusy(false);
    }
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
        <div className="rounded-2xl border border-[#191817]/10 bg-white px-8 py-6 text-sm text-[#57514B]">
          Loading Chop Express Admin Console...
        </div>
      </div>
    );
  }

  if (authStatus.needsClaim && !adminToken) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-16 text-[#191817]">
        <form
          onSubmit={handleClaimInitialPasscode}
          className="w-full max-w-md rounded-2xl border border-[#191817]/12 bg-white p-8"
        >
          <BrandLogo size="md" surface="light" className="mb-4" />
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C24D00]">
            <KeyRound className="h-4 w-4" />
            <span>Chop Express · First-Run Passcode Setup</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
            Set Admin Access Code
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#57514B]">
            No Google account required. Enter your initial admin passcode below (for example,{' '}
            <code className="font-mono-tabular font-semibold text-[#191817]">123456</code>). You
            can change this passcode anytime inside Admin Settings.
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
              <label className="block text-xs font-semibold text-[#191817]">
                Confirm Passcode
              </label>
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

          <div className="mt-6 border-t border-[#191817]/10 pt-4 text-center">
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-16 text-[#191817]">
        <form
          onSubmit={handleVerifyPasscode}
          className="w-full max-w-md rounded-2xl border border-[#191817]/12 bg-white p-8"
        >
          <BrandLogo size="md" surface="light" className="mb-4" />
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C24D00]">
            <Lock className="h-4 w-4" />
            <span>Chop Express · Admin Passcode Gate</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
            Admin &amp; Asset Console
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#57514B]">
            Enter your admin passcode to manage storefront assets, menus, Naira pricing, Lagos
            26-hub pages, and incoming quotes in real time.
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

          <div className="mt-6 border-t border-[#191817]/10 pt-4 text-center">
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

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#191817]">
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
                  {item.id === 'inquiries' && inquiries.filter((i) => i.status === 'new').length > 0 && (
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        active ? 'text-[#191817]' : 'text-[#F58220]'
                      }`}
                    >
                      {inquiries.filter((i) => i.status === 'new').length}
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
            onClick={() => setAdminToken(null)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F58220] hover:underline"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock Console
          </button>
        </div>
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-[#191817] p-4 text-[#FAF7F2]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <BrandLogo size="sm" surface="dark" />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close Admin Menu"
                className="p-1 text-[#C5BCB2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateSection(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                      activeSection === item.id
                        ? 'bg-[#F58220] font-bold text-[#191817]'
                        : 'text-[#C5BCB2]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Close backdrop"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#191817]/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open Navigation"
              className="rounded-lg border border-[#191817]/15 p-2 lg:hidden"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div className="text-xs text-[#57514B]">
              <span>Chop Express</span>
              <span aria-hidden="true"> / </span>
              <span>Admin</span>
              <span aria-hidden="true"> / </span>
              <span className="font-semibold text-[#191817]">
                {NAV_ITEMS.find((i) => i.id === activeSection)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="hidden font-mono-tabular text-[#1B4D3E] sm:inline">
              {liveConnected ? 'Realtime SSE Stream Active' : 'Connecting Live Stream...'}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#191817]/15 px-3 py-1.5 font-semibold text-[#191817] hover:border-[#F58220]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {feedback && (
          <div
            className={`border-b px-6 py-3 text-xs font-semibold ${
              feedback.type === 'success'
                ? 'border-[#1B4D3E]/25 bg-[#1B4D3E]/10 text-[#1B4D3E]'
                : 'border-[#C24D00]/25 bg-[#F58220]/10 text-[#C24D00]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-display text-3xl font-bold tracking-tight">
                    Operations &amp; Real-Time CMS
                  </h1>
                  <p className="mt-1 text-sm text-[#57514B]">
                    Every edit here propagates instantaneously to visitors on /, /catering/*, and
                    /partners via real-time server streams.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSyncBaseline()}
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#191817] px-4 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#F58220] hover:text-[#191817] disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5 text-[#F58220]" />
                  Sync Starter Menu Items
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-[#191817]/10 bg-white p-5">
                  <p className="text-xs text-[#57514B]">Live Dishes</p>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold">
                    {allMenuDishes.filter((d) => d.active).length}
                  </p>
                  <p className="mt-1 text-xs text-[#57514B]">
                    {allMenuDishes.filter((d) => d.isCustomOverride).length} CMS-managed
                  </p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-5">
                  <p className="text-xs text-[#57514B]">Managed Media Assets</p>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold">
                    {managedAssets.length}
                  </p>
                  <p className="mt-1 text-xs text-[#57514B]">6 core slots + custom URLs</p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-5">
                  <p className="text-xs text-[#57514B]">Lagos Hub Overrides</p>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold">
                    {Object.keys(locationOverridesMap).length} / 26
                  </p>
                  <p className="mt-1 text-xs text-[#57514B]">All 26 deep routes live</p>
                </div>
                <div className="rounded-xl border border-[#191817]/10 bg-white p-5">
                  <p className="text-xs text-[#57514B]">Customer Inquiries</p>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#C24D00]">
                    {inquiries.length}
                  </p>
                  <p className="mt-1 text-xs text-[#57514B]">
                    {inquiries.filter((i) => i.status === 'new').length} new awaiting review
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#191817]/10 bg-white p-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#191817]/10 pb-4">
                  <h2 className="font-display text-xl font-semibold">Latest Quote &amp; B2B Leads</h2>
                  <button
                    type="button"
                    onClick={() => navigateSection('inquiries')}
                    className="text-xs font-semibold text-[#C24D00] hover:underline"
                  >
                    Open Full CRM
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#57514B]">
                    No quote or partner inquiries recorded yet. Submissions from the Quote Estimator
                    and B2B Portal will appear here in real time.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#191817]/10">
                    {inquiries.slice(0, 5).map((inq) => (
                      <div
                        key={inq.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#191817]">
                            {inq.contactName || inq.organization || 'Anonymous Estimator Lead'} ·{' '}
                            <span className="text-[#C24D00]">{inq.eventType}</span>
                          </p>
                          <p className="text-xs text-[#57514B]">
                            {inq.cityName || 'Lagos'} · {inq.guestCount.toLocaleString()} guests ·{' '}
                            {inq.tier} Tier · {formatInquiryDate(inq.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tabular text-xs font-semibold text-[#191817]">
                            {inq.estimatedMinNgn > 0
                              ? `${formatNaira(inq.estimatedMinNgn)}–${formatNaira(inq.estimatedMaxNgn)}`
                              : inq.inquiryType}
                          </span>
                          <span className="rounded-md bg-[#F2ECE4] px-2.5 py-1 text-xs font-semibold text-[#191817]">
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

          {activeSection === 'assets' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">
                  Media &amp; Culinary Assets Manager
                </h1>
                <p className="mt-1 text-sm text-[#57514B]">
                  Inspect live storefront photography slots or attach a custom HTTPS image URL to
                  replace any section visual instantly.
                </p>
              </div>

              <form
                onSubmit={handleSaveAsset}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-6"
              >
                <h2 className="font-display text-xl font-semibold">
                  Register or Override a Visual Asset Slot
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#191817]">
                      Target Storefront Slot
                    </label>
                    <select
                      value={newAsset.slotKey}
                      onChange={(e) =>
                        setNewAsset((p) => ({
                          ...p,
                          slotKey: e.target.value as CulinaryImageKey | 'custom',
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    >
                      {SLOT_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                      <option value="custom">Custom Library Reference</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#191817]">
                      Asset Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newAsset.title}
                      onChange={(e) => setNewAsset((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Lagos Party Jollof Hero Refresh"
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#191817]">
                    HTTPS Image URL
                  </label>
                  <input
                    type="url"
                    required
                    value={newAsset.imageUrl}
                    onChange={(e) => setNewAsset((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#191817]">Alt Text</label>
                    <input
                      type="text"
                      required
                      value={newAsset.altText}
                      onChange={(e) => setNewAsset((p) => ({ ...p, altText: e.target.value }))}
                      placeholder="Accessible description of the dish or event setup"
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#191817]">
                      Editorial Caption
                    </label>
                    <input
                      type="text"
                      value={newAsset.caption}
                      onChange={(e) => setNewAsset((p) => ({ ...p, caption: e.target.value }))}
                      placeholder="e.g. Smoky Party Jollof · Cast-Iron Service"
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  Save &amp; Apply Asset Live
                </button>
              </form>

              <div>
                <h2 className="font-display text-xl font-semibold">
                  Active Storefront Culinary Visuals (6 Core Slots)
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {SLOT_OPTIONS.map((slot) => {
                    const resolved = getAssetForSlot(slot.key);
                    const isOverridden =
                      typeof resolved.src === 'string' ||
                      (slot.key === 'heroJollof' && siteSettings.heroImageUrl.length > 4);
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
                            <span className="font-mono-tabular font-semibold text-[#C24D00]">
                              {slot.key}
                            </span>
                            <span className="font-semibold text-[#1B4D3E]">
                              {isOverridden ? 'Custom Live URL' : 'Default Local Asset'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#57514B]">{resolved.caption}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {managedAssets.length > 0 && (
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-6">
                  <h2 className="font-display text-xl font-semibold">
                    CMS Registered Asset Overrides
                  </h2>
                  <div className="mt-4 divide-y divide-[#191817]/10">
                    {managedAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[#191817]">
                            {asset.title}{' '}
                            <span className="font-mono-tabular text-xs text-[#C24D00]">
                              ({asset.slotKey})
                            </span>
                          </p>
                          <p className="truncate text-xs text-[#57514B]">{asset.imageUrl}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleToggleAsset(asset.id, !asset.active)}
                            className="rounded-md border border-[#191817]/15 px-3 py-1.5 text-xs font-semibold"
                          >
                            {asset.active ? 'Active (Disable)' : 'Disabled (Enable)'}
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

          {activeSection === 'menus' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">
                  Menus &amp; Tier Pricing
                </h1>
                <p className="mt-1 text-sm text-[#57514B]">
                  Edit per-guest Naira pricing ranges used across the Quote Estimator, or add/toggle
                  dishes in the Menu Explorer.
                </p>
              </div>

              <form
                onSubmit={handleSaveSiteSettings}
                className="rounded-2xl border border-[#191817]/10 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-semibold">
                    Live Per-Guest Naira Pricing (Classic · Premium · VVIP)
                  </h2>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F58220] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Update Live Naira Rates
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-4">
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

                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-4">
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

                  <div className="rounded-xl border border-[#191817]/10 bg-[#FAF7F2] p-4">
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

              <form
                onSubmit={handleSaveDish}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold">
                    {editingDish ? `Editing Dish: ${editingDish.name}` : 'Add New Menu Dish'}
                  </h2>
                  {editingDish && (
                    <button
                      type="button"
                      onClick={() => setEditingDish(null)}
                      className="text-xs font-semibold text-[#57514B] hover:text-[#191817]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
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

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold">Spice Calibration Note</label>
                    <input
                      type="text"
                      required
                      value={dishForm.spiceNote}
                      onChange={(e) => setDishForm((p) => ({ ...p, spiceNote: e.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Pairing Hint</label>
                    <input
                      type="text"
                      value={dishForm.pairingHint}
                      onChange={(e) => setDishForm((p) => ({ ...p, pairingHint: e.target.value }))}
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

              <div className="rounded-2xl border border-[#191817]/10 bg-white p-6">
                <h2 className="font-display text-xl font-semibold">
                  All Storefront Dishes ({allMenuDishes.length})
                </h2>
                <div className="mt-4 divide-y divide-[#191817]/10">
                  {allMenuDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#191817]">
                          {dish.name}{' '}
                          <span className="text-xs font-medium text-[#C24D00]">
                            · {dish.tier}
                          </span>
                        </p>
                        <p className="text-xs text-[#57514B]">
                          {dish.categoryId} · {dish.spiceNote} ·{' '}
                          {dish.isCustomOverride ? 'CMS Live' : 'Static Baseline'}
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

          {activeSection === 'portfolio' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">
                  Event Portfolio Manager
                </h1>
                <p className="mt-1 text-sm text-[#57514B]">
                  Publish real Lagos weddings, corporate summits, and Owambes to the storefront
                  proof gallery.
                </p>
              </div>

              <form
                onSubmit={handleSavePortfolioCase}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold">
                    {editingCase ? 'Edit Case Study' : 'Add New Portfolio Case Study'}
                  </h2>
                  {editingCase && (
                    <button
                      type="button"
                      onClick={() => setEditingCase(null)}
                      className="text-xs font-semibold text-[#57514B]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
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

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold">Lagos Neighborhood</label>
                    <input
                      type="text"
                      required
                      value={caseForm.locationName}
                      onChange={(e) =>
                        setCaseForm((p) => ({
                          ...p,
                          locationName: e.target.value,
                          locationSlug: slugifyId(e.target.value, 'lagos'),
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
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
                      {SLOT_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.key}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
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
                    <label className="block text-xs font-semibold">
                      Custom HTTPS Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={caseForm.imageUrl}
                      onChange={(e) => setCaseForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      placeholder="https://..."
                      className="mt-1.5 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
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

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Portfolio Study Live
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-2">
                {portfolioStudies.map((study) => (
                  <div
                    key={study.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#191817]/10 bg-white p-5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#C24D00]">
                        {study.eventType} · {study.locationName} ·{' '}
                        <span className="font-mono-tabular">{study.guestsServed} guests</span>
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold">{study.title}</h3>
                      <p className="mt-1.5 text-xs text-[#57514B]">{study.outcomeQuote}</p>
                    </div>
                    <div className="mt-4 flex items-center gap-3 border-t border-[#191817]/10 pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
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
                        }}
                        className="font-semibold text-[#C24D00] hover:underline"
                      >
                        Edit Study
                      </button>
                      <span className="text-[#57514B]">
                        {study.isCustomOverride ? 'CMS Live' : 'Static Baseline'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'locations' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">
                  Lagos 26-Hub Landing Page Manager
                </h1>
                <p className="mt-1 text-sm text-[#57514B]">
                  Select any Lagos neighborhood to customize its landing headline, estate dispatch
                  notes, recommended tier, and FAQ in real time.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-4 lg:col-span-4">
                  <input
                    type="text"
                    value={locSearch}
                    onChange={(e) => setLocSearch(e.target.value)}
                    placeholder="Filter 26 Lagos areas..."
                    className="w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                  <div className="mt-3 max-h-[460px] space-y-1 overflow-y-auto">
                    {filteredLocations.map((loc) => (
                      <button
                        key={loc.slug}
                        type="button"
                        onClick={() => handleSelectLocation(loc.slug)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                          selectedLocSlug === loc.slug
                            ? 'bg-[#191817] text-[#FAF7F2]'
                            : 'text-[#57514B] hover:bg-[#F2ECE4] hover:text-[#191817]'
                        }`}
                      >
                        <span>{loc.name}</span>
                        {locationOverridesMap[loc.slug] && (
                          <span className="text-[10px] text-[#F58220]">LIVE</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSaveLocationOverride}
                  className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-6 lg:col-span-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#191817]/10 pb-3">
                    <div>
                      <p className="font-mono-tabular text-xs text-[#C24D00]">
                        /catering/{activeLocationObj.slug}
                      </p>
                      <h2 className="font-display text-xl font-semibold">
                        Edit {activeLocationObj.name} Page
                      </h2>
                    </div>
                    <Link
                      href={`/catering/${activeLocationObj.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4D3E] hover:underline"
                    >
                      Open Page
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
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
                      onChange={(e) => setLocForm((p) => ({ ...p, localIntro: e.target.value }))}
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
                          setLocForm((p) => ({ ...p, recommendedPackageName: e.target.value }))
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
                        onChange={(e) => setLocForm((p) => ({ ...p, faqAnswer: e.target.value }))}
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
                    Publish {activeLocationObj.name} Updates
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">
                  Site &amp; Hero Configuration
                </h1>
                <p className="mt-1 text-sm text-[#57514B]">
                  Control live homepage Hero copy, Hero culinary image URL, WhatsApp dispatch
                  number, emails, booking banner, and admin passcode.
                </p>
              </div>

              <form
                onSubmit={handleSaveSiteSettings}
                className="grid gap-5 rounded-2xl border border-[#191817]/10 bg-white p-6"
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

                <div>
                  <label className="block text-xs font-semibold">
                    Custom Hero Image HTTPS URL (Leave blank to use default hot Jollof photo)
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.heroImageUrl}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroImageUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-[#191817]/15 bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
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
                  className="inline-flex items-center gap-2 self-start rounded-lg bg-[#F58220] px-6 py-3 text-xs font-bold text-[#191817] hover:bg-[#E07010]"
                >
                  <Save className="h-4 w-4" />
                  Publish Site Config Live
                </button>
              </form>

              <form
                onSubmit={handleRotatePasscode}
                className="grid gap-4 rounded-2xl border border-[#191817]/10 bg-white p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold">
                      Change Admin Access Passcode
                    </h2>
                    <p className="mt-1 text-xs text-[#57514B]">
                      {authStatus.envManaged
                        ? 'ADMIN_PASSCODE is currently set in environment secrets. To change it inside this dashboard, remove ADMIN_PASSCODE from environment configuration.'
                        : 'Update the shared passcode used to unlock /admin and /.admin.'}
                    </p>
                  </div>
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

          {activeSection === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-bold tracking-tight">
                    Leads, Quotes &amp; B2B Inquiries
                  </h1>
                  <p className="mt-1 text-sm text-[#57514B]">
                    Live feed of quotes, tasting requests, and planner onboarding inquiries
                    submitted from the storefront.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'new', 'contacted', 'confirmed', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setInquiryFilter(status)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${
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
                <div className="rounded-2xl border border-[#191817]/10 bg-white p-12 text-center text-sm text-[#57514B]">
                  No inquiries matching this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className="rounded-2xl border border-[#191817]/10 bg-white p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold uppercase text-[#C24D00]">
                              {inq.inquiryType.replace('_', ' ')}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-[#57514B]">
                              {formatInquiryDate(inq.createdAt)}
                            </span>
                          </div>
                          <h2 className="mt-1 font-display text-xl font-semibold">
                            {inq.contactName || inq.organization || 'Guest Quote Inquiry'} —{' '}
                            {inq.eventType}
                          </h2>
                          <p className="mt-1 text-sm text-[#57514B]">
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

                        <div className="flex flex-col items-end gap-2">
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
                              Reply on WhatsApp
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
    </div>
  );
}
