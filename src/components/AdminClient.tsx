'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Bell,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  Trash2,
  Edit3,
  Mail,
} from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PRODUCT_CATEGORIES,
  type ContactMessageDTO,
  type OrderDTO,
  type OrderStatus,
  type ProductDTO,
  type StoreSettingsDTO,
} from '../lib/types';
import { formatPriceFcfa, formatQuantityLabel } from '../lib/format';
import { useCart } from './CartContext';

const GALLERY_PRESETS = [
  { label: 'Entrecôte Hero', url: '/assets/generated/hero_prime_cuts_1796381186083.jpg' },
  { label: 'Pièce Al Madina', url: '/assets/aistudio/alma7_66c8f34b.jpg' },
  { label: 'Bœuf en barquette', url: '/assets/aistudio/alma8_47b3685c.jpg' },
  { label: 'Merguez Al Madina', url: '/assets/aistudio/alma6_5cdd7657.jpg' },
  { label: 'Côtes de veau', url: '/assets/generated/category_veal_chops_1796381186734.jpg' },
  { label: 'Carré d’agneau', url: '/assets/generated/category_lamb_rack_1796381186715.jpg' },
  { label: 'Brochettes marinées', url: '/assets/generated/category_marinated_cuts_1796381185965.jpg' },
  { label: 'Cuisses de poulet', url: '/assets/aistudio/alma1_1147d3c3.jpg' },
  { label: 'Panés Al Madina', url: '/assets/aistudio/alma5_84c25793.jpg' },
  { label: 'Gambas semi-décortiquées', url: '/assets/aistudio/alma4_d1213e99.jpg' },
  { label: 'Gambas décortiquées', url: '/assets/aistudio/alma2_04526729.jpg' },
];

type AdminTab = 'orders' | 'products' | 'settings' | 'messages';

export function AdminClient() {
  const { refreshSettings } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [messages, setMessages] = useState<ContactMessageDTO[]>([]);
  const [settingsForm, setSettingsForm] = useState<StoreSettingsDTO | null>(null);

  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('tous');
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Bœuf',
    meatType: 'Bœuf',
    pricePerUnit: 8500,
    unitLabel: 'kg',
    isWeighted: true,
    stock: 20,
    featured: true,
    isDemo: false,
    description: '',
    preparationInfo: '',
    image: GALLERY_PRESETS[0].url,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const getToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const loadAdminData = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    setLoadingData(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ordersRes, productsRes, settingsRes, messagesRes] = await Promise.all([
        fetch('/api/orders', { headers }),
        fetch('/api/products'),
        fetch('/api/settings'),
        fetch('/api/contact', { headers }),
      ]);

      if (ordersRes.ok) {
        const d = await ordersRes.json();
        setOrders(d.orders || []);
      }
      if (productsRes.ok) {
        const d = await productsRes.json();
        setProducts(d.products || []);
      }
      if (settingsRes.ok) {
        const d = await settingsRes.json();
        setSettingsForm(d.settings || null);
      }
      if (messagesRes.ok) {
        const d = await messagesRes.json();
        setMessages(d.messages || []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [getToken]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthError('');
      if (!fbUser) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }

      try {
        const token = await fbUser.getIdToken();
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setIsAdmin(true);
          await loadAdminData();
        } else {
          setIsAdmin(false);
          setAuthError(
            "Ce compte Google n'est pas autorisé à accéder à l'administration."
          );
        }
      } catch {
        setIsAdmin(false);
        setAuthError('Impossible de vérifier les droits administrateur.');
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [loadAdminData]);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch {
      setAuthError('La connexion Google a été annulée ou refusée.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const unreadOrdersCount = useMemo(
    () => orders.filter((o) => !o.isReadByAdmin).length,
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'tous') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const updateOrderStatus = async (orderId: number, status: OrderStatus) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, isReadByAdmin: true }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, isReadByAdmin: true } : o
        )
      );
      showToast('Statut de commande mis à jour.');
    }
  };

  const markOrderRead = async (orderId: number) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isReadByAdmin: true }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, isReadByAdmin: true } : o))
      );
    }
  };

  const openEditProduct = (p: ProductDTO) => {
    setEditingProduct(p);
    setShowNewProductForm(false);
    setProductForm({
      name: p.name,
      category: p.category,
      meatType: p.meatType,
      pricePerUnit: p.pricePerUnit,
      unitLabel: p.unitLabel,
      isWeighted: p.isWeighted,
      stock: p.stock,
      featured: p.featured,
      isDemo: p.isDemo,
      description: p.description,
      preparationInfo: p.preparationInfo,
      image: p.images[0] || GALLERY_PRESETS[0].url,
    });
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setShowNewProductForm(true);
    setProductForm({
      name: '',
      category: 'Bœuf',
      meatType: 'Bœuf',
      pricePerUnit: 8500,
      unitLabel: 'kg',
      isWeighted: true,
      stock: 20,
      featured: true,
      isDemo: false,
      description: '',
      preparationInfo: '',
      image: GALLERY_PRESETS[0].url,
    });
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;

    const payload = {
      ...productForm,
      images: [productForm.image],
    };

    const url = editingProduct
      ? `/api/products/${editingProduct.id}`
      : '/api/products';
    const method = editingProduct ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      if (editingProduct) {
        setProducts((prev) =>
          prev.map((item) => (item.id === editingProduct.id ? data.product : item))
        );
        showToast('Produit mis à jour.');
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast('Nouveau produit ajouté au catalogue.');
      }
      setEditingProduct(null);
      setShowNewProductForm(false);
    } else {
      const err = await res.json();
      showToast(err.error || 'Erreur lors de la sauvegarde.');
    }
  };

  const deleteProduct = async (productId: number) => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast('Produit supprimé.');
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      const data = await res.json();
      setSettingsForm(data.settings);
      await refreshSettings();
      showToast('Informations de la boutique enregistrées.');
    } else {
      showToast('Erreur lors de la sauvegarde des paramètres.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#0B0B0C] text-[#F7F4EE]">
        <p className="text-sm text-[#DFC07C]">Vérification de la session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-[78vh] items-center justify-center bg-[#0B0B0C] px-4 py-16 text-[#F7F4EE]">
        <div className="w-full max-w-md rounded-sm border border-[#C9A45C]/25 bg-[#141312] p-8 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#C9A45C]" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[#DFC07C]">
            Espace Administration
          </h1>
          <p className="mt-2 text-sm text-[#F7F4EE]/70">
            Connectez-vous avec votre compte Google administrateur pour gérer les produits,
            les tarifs, les stocks et les commandes Al Madina Boucherie.
          </p>

          {authError && (
            <div className="mt-5 rounded-sm border border-red-400/30 bg-red-950/50 p-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleLogin}
              className="flex min-h-[46px] items-center justify-center rounded-sm bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0B0C] hover:bg-[#DFC07C]"
            >
              Se connecter avec Google
            </button>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-[#F7F4EE]/60 hover:text-[#F7F4EE]"
              >
                Changer de compte ({user.email})
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#141312]">
      {/* Top Admin Header */}
      <section className="bg-[#0B0B0C] py-10 text-[#F7F4EE]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#DFC07C]">
              ADMINISTRATION AL MADINA
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#F7F4EE]">
              Gestion de la boucherie
            </h1>
            <p className="mt-1 text-xs text-[#F7F4EE]/60">
              Connecté : {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={loadAdminData}
              disabled={loadingData}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-white/15 px-4 text-xs font-semibold text-[#F7F4EE] hover:bg-white/5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Actualiser
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#C9A45C]/35 px-4 text-xs font-semibold text-[#DFC07C] hover:bg-[#C9A45C]/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div className="mb-6 rounded-sm border border-emerald-800/30 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            {toast}
          </div>
        )}

        {unreadOrdersCount > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#7A5B22]/30 bg-[#EFEAE0] px-5 py-3.5">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#141312]">
              <Bell className="h-4 w-4 text-[#7A5B22]" />
              <span>
                {unreadOrdersCount} nouvelle{unreadOrdersCount > 1 ? 's' : ''} commande
                {unreadOrdersCount > 1 ? 's' : ''} en attente de lecture
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="text-xs font-semibold text-[#7A5B22] underline"
            >
              Consulter les commandes
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#141312]/12 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-sm px-5 text-xs font-semibold ${
              activeTab === 'orders'
                ? 'bg-[#141312] text-[#DFC07C]'
                : 'bg-[#EFEAE0] text-[#141312]/80 hover:bg-[#141312]/10'
            }`}
          >
            <Bell className="h-3.5 w-3.5" />
            Commandes ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-sm px-5 text-xs font-semibold ${
              activeTab === 'products'
                ? 'bg-[#141312] text-[#DFC07C]'
                : 'bg-[#EFEAE0] text-[#141312]/80 hover:bg-[#141312]/10'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Catalogue & Prix ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-sm px-5 text-xs font-semibold ${
              activeTab === 'settings'
                ? 'bg-[#141312] text-[#DFC07C]'
                : 'bg-[#EFEAE0] text-[#141312]/80 hover:bg-[#141312]/10'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Boutique & Histoire
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-sm px-5 text-xs font-semibold ${
              activeTab === 'messages'
                ? 'bg-[#141312] text-[#DFC07C]'
                : 'bg-[#EFEAE0] text-[#141312]/80 hover:bg-[#141312]/10'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Messages ({messages.length})
          </button>
        </div>

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2 pb-5">
              <button
                type="button"
                onClick={() => setOrderStatusFilter('tous')}
                className={`min-h-[36px] rounded-sm px-3.5 text-xs font-semibold ${
                  orderStatusFilter === 'tous'
                    ? 'bg-[#141312] text-[#DFC07C]'
                    : 'bg-[#EFEAE0] text-[#141312]'
                }`}
              >
                Toutes
              </button>
              {ORDER_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`min-h-[36px] rounded-sm px-3.5 text-xs font-semibold ${
                    orderStatusFilter === st
                      ? 'bg-[#141312] text-[#DFC07C]'
                      : 'bg-[#EFEAE0] text-[#141312]'
                  }`}
                >
                  {ORDER_STATUS_LABELS[st]}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-10 text-center text-sm text-[#141312]/65">
                Aucune commande dans cette vue.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`rounded-sm border p-6 ${
                      order.isReadByAdmin
                        ? 'border-[#141312]/12 bg-[#EFEAE0]'
                        : 'border-[#7A5B22] bg-[#F7F4EE]'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[#141312]/10 pb-4 md:flex-row md:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#141312]/65">
                          <span className="font-semibold tabular-nums text-[#141312]">
                            {order.orderNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {new Date(order.createdAt).toLocaleString('fr-FR')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            Canal : {order.channel === 'whatsapp' ? 'WhatsApp' : 'Site web'}
                          </span>
                          {!order.isReadByAdmin && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#7A5B22]">
                                Nouvelle commande
                              </span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 text-base font-semibold">
                          {order.customerName} — {order.customerPhone}
                        </p>
                        <p className="text-xs text-[#141312]/70">
                          {order.deliveryMethod === 'retrait'
                            ? 'Retrait en boutique'
                            : `Livraison : ${order.address}, ${order.neighborhood}, ${order.city}`}{' '}
                          · {order.deliverySlot}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-semibold tabular-nums">
                          {formatPriceFcfa(order.total)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-10 rounded-sm border border-[#141312]/25 bg-[#F7F4EE] px-3 text-xs font-semibold text-[#141312]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                        {!order.isReadByAdmin && (
                          <button
                            type="button"
                            onClick={() => markOrderRead(order.id)}
                            className="min-h-[38px] rounded-sm border border-[#141312]/20 px-3 text-xs font-semibold hover:bg-[#141312]/5"
                          >
                            Marquer lu
                          </button>
                        )}
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1 text-sm">
                      {order.items.map((item, i) => (
                        <li key={i} className="flex justify-between">
                          <span>
                            {item.name} (
                            {formatQuantityLabel(item.quantity, item.unitLabel)})
                          </span>
                          <span className="tabular-nums font-medium">
                            {formatPriceFcfa(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {order.notes && (
                      <p className="mt-3 text-xs text-[#141312]/70">
                        Instructions : {order.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="mt-6">
            <div className="flex items-center justify-between pb-5">
              <h2 className="font-serif text-2xl font-semibold">
                Catalogue, tarifs & stocks
              </h2>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#141312] px-5 text-xs font-semibold text-[#DFC07C]"
              >
                <Plus className="h-4 w-4" />
                Ajouter un produit
              </button>
            </div>

            {(showNewProductForm || editingProduct) && (
              <form
                onSubmit={saveProduct}
                className="mb-8 rounded-sm border border-[#141312]/15 bg-[#EFEAE0] p-6 space-y-4"
              >
                <h3 className="font-serif text-xl font-semibold">
                  {editingProduct
                    ? `Modifier : ${editingProduct.name}`
                    : 'Nouveau produit'}
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold">Nom *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({ ...productForm, name: e.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Catégorie *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({ ...productForm, category: e.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Type de viande</label>
                    <input
                      type="text"
                      value={productForm.meatType}
                      onChange={(e) =>
                        setProductForm({ ...productForm, meatType: e.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold">
                      Prix unitaire (FCFA) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={productForm.pricePerUnit}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          pricePerUnit: Number(e.target.value),
                        })
                      }
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Unité</label>
                    <input
                      type="text"
                      value={productForm.unitLabel}
                      onChange={(e) =>
                        setProductForm({ ...productForm, unitLabel: e.target.value })
                      }
                      placeholder="kg, barquette, pièce..."
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Stock disponible</label>
                    <input
                      type="number"
                      min={0}
                      value={productForm.stock}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stock: Number(e.target.value),
                        })
                      }
                      className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div className="flex items-end gap-4 pb-2">
                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={productForm.isWeighted}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            isWeighted: e.target.checked,
                          })
                        }
                      />
                      Au poids (0,5 kg)
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={productForm.featured}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            featured: e.target.checked,
                          })
                        }
                      />
                      Vedette
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold">
                    Photographie (sélectionner ou saisir URL)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {GALLERY_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() =>
                          setProductForm({ ...productForm, image: preset.url })
                        }
                        className={`rounded-sm border px-2.5 py-1.5 text-xs ${
                          productForm.image === preset.url
                            ? 'border-[#141312] bg-[#141312] text-[#DFC07C]'
                            : 'border-[#141312]/20 bg-[#F7F4EE]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={productForm.image}
                    onChange={(e) =>
                      setProductForm({ ...productForm, image: e.target.value })
                    }
                    className="mt-2 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Description</label>
                    <textarea
                      rows={3}
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          description: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] p-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">
                      Conseils de préparation
                    </label>
                    <textarea
                      rows={3}
                      value={productForm.preparationInfo}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          preparationInfo: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] p-3 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={productForm.isDemo}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isDemo: e.target.checked })
                      }
                    />
                    Marquer comme article de démonstration
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setShowNewProductForm(false);
                      }}
                      className="min-h-[40px] rounded-sm border border-[#141312]/25 px-5 text-xs font-semibold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-sm bg-[#141312] px-6 text-xs font-semibold text-[#DFC07C]"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-sm border border-[#141312]/12 bg-[#EFEAE0]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#141312]/12 bg-[#141312] text-xs text-[#DFC07C]">
                  <tr>
                    <th className="px-4 py-3">Produit</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3">Prix</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141312]/10">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-sm bg-[#0B0B0C]">
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              sizes="56px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold">{p.name}</p>
                            <p className="text-xs text-[#141312]/60">
                              {p.unitLabel} {p.featured ? '· Vedette' : ''}{' '}
                              {p.isDemo ? '· Démo' : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{p.category}</td>
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        {formatPriceFcfa(p.pricePerUnit)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{p.stock}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            aria-label={`Modifier ${p.name}`}
                            className="rounded-sm border border-[#141312]/20 p-2 hover:bg-[#141312]/5"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            aria-label={`Supprimer ${p.name}`}
                            className="rounded-sm border border-red-900/20 p-2 text-red-800 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS */}
        {activeTab === 'settings' && settingsForm && (
          <form
            onSubmit={saveSettings}
            className="mt-6 rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-serif text-2xl font-semibold">
              Informations de la boutique & Histoire
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold">Nom de la boutique</label>
                <input
                  type="text"
                  value={settingsForm.shopName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, shopName: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Slogan</label>
                <input
                  type="text"
                  value={settingsForm.tagline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tagline: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Téléphone affiché</label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, phone: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Numéro WhatsApp (format international sans +)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Email de contact</label>
                <input
                  type="email"
                  value={settingsForm.email}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, email: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Lien Instagram</label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Adresse</label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, address: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Ville</label>
                <input
                  type="text"
                  value={settingsForm.city}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, city: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Frais de livraison (FCFA)
                </label>
                <input
                  type="number"
                  value={settingsForm.deliveryFee}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      deliveryFee: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Seuil livraison offerte (FCFA)
                </label>
                <input
                  type="number"
                  value={settingsForm.freeDeliveryThreshold}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      freeDeliveryThreshold: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Latitude GPS</label>
                <input
                  type="number"
                  step="any"
                  value={settingsForm.lat}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      lat: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Longitude GPS</label>
                <input
                  type="number"
                  step="any"
                  value={settingsForm.lng}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      lng: Number(e.target.value),
                    })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-4 border-t border-[#141312]/12 pt-5">
              <div>
                <label className="block text-xs font-semibold">
                  Titre — Notre Boucherie
                </label>
                <input
                  type="text"
                  value={settingsForm.storyTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, storyTitle: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">
                  Histoire & présentation officielle
                </label>
                <textarea
                  rows={4}
                  value={settingsForm.storyBody}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, storyBody: e.target.value })
                  }
                  className="mt-1 w-full rounded-sm border border-[#141312]/20 bg-[#F7F4EE] p-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[46px] rounded-sm bg-[#141312] px-7 text-sm font-semibold text-[#DFC07C]"
            >
              Enregistrer les informations
            </button>
          </form>
        )}

        {/* TAB 4: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="mt-6 space-y-4">
            {messages.length === 0 ? (
              <div className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-10 text-center text-sm text-[#141312]/65">
                Aucun message reçu pour le moment.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-sm border border-[#141312]/12 bg-[#EFEAE0] p-6"
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-[#141312]/60">
                    <span className="font-semibold text-[#141312]">
                      {m.name} · {m.phone} {m.email ? `· ${m.email}` : ''}
                    </span>
                    <span>{new Date(m.createdAt).toLocaleString('fr-FR')}</span>
                  </div>
                  <p className="mt-2 font-semibold text-sm">{m.subject}</p>
                  <p className="mt-1 text-sm text-[#141312]/80">{m.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
