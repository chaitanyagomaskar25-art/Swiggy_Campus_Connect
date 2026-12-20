import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookmarkPlus,
  Clock,
  Edit3,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  SkeletonCard,
} from '../components/ui';
import * as antiCraveService from '../services/antiCraveService';
import { addCartItem } from '../store/cartSlice';
import { getDishImage } from '../utils/foodImages';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

const EXCLUSION_OPTIONS = [
  { key: 'excludeDeepFried', label: 'No Deep-Fried' },
  { key: 'excludeHeavyGravy', label: 'No Heavy Gravy' },
  { key: 'excludeExtraSpicy', label: 'No Extra Spicy' },
  { key: 'excludeMaida', label: 'No Maida' },
];

export default function AntiCravePage() {
  const dispatch = useDispatch();
  const toast = useToast();

  const [exclusions, setExclusions] = useState({
    excludeDeepFried: false,
    excludeHeavyGravy: false,
    excludeExtraSpicy: false,
    excludeMaida: false,
  });
  const [maxPrice, setMaxPrice] = useState('');
  const [maxTotalTimeMins, setMaxTotalTimeMins] = useState('');
  const [strictVerifiedOnly, setStrictVerifiedOnly] = useState(false);

  const [verifiedDishes, setVerifiedDishes] = useState([]);
  const [unverifiedDishes, setUnverifiedDishes] = useState([]);
  const [builtInPresets, setBuiltInPresets] = useState([]);
  const [customPresets, setCustomPresets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [presetModalOpen, setPresetModalOpen] = useState(false);
  const [editingPresetId, setEditingPresetId] = useState(null);
  const [presetName, setPresetName] = useState('');

  const loadDishes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await antiCraveService.getAntiCraveDishes({
        excludeDeepFried: exclusions.excludeDeepFried ? 'true' : undefined,
        excludeHeavyGravy: exclusions.excludeHeavyGravy ? 'true' : undefined,
        excludeExtraSpicy: exclusions.excludeExtraSpicy ? 'true' : undefined,
        excludeMaida: exclusions.excludeMaida ? 'true' : undefined,
        maxPrice: maxPrice || undefined,
        maxTotalTimeMins: maxTotalTimeMins || undefined,
        strictVerifiedOnly: strictVerifiedOnly ? 'true' : undefined,
      });
      setVerifiedDishes(data.verifiedDishes || []);
      setUnverifiedDishes(data.unverifiedDishes || []);
    } catch (err) {
      toast.error('Filter Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [exclusions, maxPrice, maxTotalTimeMins, strictVerifiedOnly, toast]);

  const loadPresets = useCallback(async () => {
    try {
      const data = await antiCraveService.getPresets();
      setBuiltInPresets(data.builtInPresets || []);
      setCustomPresets(data.customPresets || []);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    loadDishes();
  }, [loadDishes]);

  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  const toggleExclusion = (key) => {
    setExclusions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (preset) => {
    const names = preset.exclusions || [];
    setExclusions({
      excludeDeepFried: names.includes('No Deep-Fried'),
      excludeHeavyGravy: names.includes('No Heavy Gravy'),
      excludeExtraSpicy: names.includes('No Extra Spicy'),
      excludeMaida: names.includes('No Maida'),
    });
    setMaxPrice(preset.maxPrice ? String(preset.maxPrice) : '');
    setMaxTotalTimeMins(preset.maxTime ? String(preset.maxTime) : '');
    setStrictVerifiedOnly(Boolean(preset.strictVerifiedOnly));
    toast.info('Preset Applied', `${preset.name} filters activated.`);
  };

  const resetAll = () => {
    setExclusions({
      excludeDeepFried: false,
      excludeHeavyGravy: false,
      excludeExtraSpicy: false,
      excludeMaida: false,
    });
    setMaxPrice('');
    setMaxTotalTimeMins('');
    setStrictVerifiedOnly(false);
  };

  const openSaveModal = () => {
    setEditingPresetId(null);
    setPresetName('');
    setPresetModalOpen(true);
  };

  const openEditModal = (preset) => {
    setEditingPresetId(preset._id);
    setPresetName(preset.name);
    setPresetModalOpen(true);
  };

  const handleSaveOrUpdatePreset = async (e) => {
    e.preventDefault();
    const activeExclusions = EXCLUSION_OPTIONS.filter((opt) => exclusions[opt.key]).map(
      (opt) => opt.label
    );
    const payload = {
      name: presetName,
      exclusions: activeExclusions,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      maxTime: maxTotalTimeMins ? Number(maxTotalTimeMins) : null,
      strictVerifiedOnly,
    };

    try {
      if (editingPresetId) {
        await antiCraveService.updateCustomPreset(editingPresetId, payload);
        toast.success('Preset Updated', `${presetName} updated in MongoDB.`);
      } else {
        await antiCraveService.saveCustomPreset(payload);
        toast.success('Preset Saved', `${presetName} saved to your mood presets.`);
      }
      setPresetModalOpen(false);
      await loadPresets();
    } catch (err) {
      toast.error('Preset Error', err.message);
    }
  };

  const handleDeletePreset = async (preset) => {
    try {
      await antiCraveService.deleteCustomPreset(preset._id);
      toast.info('Preset Deleted', `${preset.name} removed.`);
      await loadPresets();
    } catch (err) {
      toast.error('Delete Failed', err.message);
    }
  };

  const handleAddToCart = async (dish) => {
    const res = await dispatch(addCartItem({ foodItemId: dish._id, qty: 1 }));
    if (addCartItem.fulfilled.match(res)) {
      toast.success('Added to Cart', `${dish.name} added.`);
    } else if (res.payload?.includes('another restaurant')) {
      const replaced = await dispatch(
        addCartItem({ foodItemId: dish._id, qty: 1, replaceCart: true })
      );
      if (addCartItem.fulfilled.match(replaced)) {
        toast.info('Cart Replaced', `Started fresh cart with ${dish.name}.`);
      }
    } else {
      toast.error('Failed to add', res.payload);
    }
  };

  const renderDishCard = (dish, isUnverified = false, idx = 0) => (
    <Card
      key={dish._id}
      hover
      className={`animate-fade-in-up stagger-${(idx % 6) + 1} flex flex-col justify-between overflow-hidden p-0 ${
        isUnverified ? 'border-amber-300 bg-amber-50/30' : ''
      }`}
    >
      <div>
        <div className="relative h-36 overflow-hidden bg-slate-100">
          <img
            src={dish.imageUrl || getDishImage(dish.name, dish.ingredientsList)}
            alt={dish.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            {isUnverified ? (
              <Badge variant="amber" dot>
                UNVERIFIED · DATA INCOMPLETE
              </Badge>
            ) : (
              <Badge variant="emerald" dot>
                VERIFIED INGREDIENT DATA
              </Badge>
            )}
            <Badge variant={dish.isVeg ? 'emerald' : 'rose'}>
              {dish.isVeg ? 'VEG' : 'NON-VEG'}
            </Badge>
          </div>
        </div>

        <div className="p-5 pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link
                to={`/foods/${dish._id}`}
                className="block text-base font-bold text-slate-900 transition-colors hover:text-[#FC8019]"
              >
                {dish.name}
              </Link>
              <p className="text-xs text-slate-500">{dish.restaurantId?.name}</p>
            </div>
            <span className="shrink-0 rounded-xl bg-orange-50 px-2.5 py-1 text-base font-extrabold text-[#C25705]">
              {formatINR(dish.price)}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">{dish.description}</p>

          {isUnverified && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              Vendor ingredient list is incomplete. Enable &ldquo;Strict Verified Only&rdquo; to hide.
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
          <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
          ~{dish.totalTimeMins} mins total
        </span>
        <Button size="sm" leftIcon={ShoppingBag} onClick={() => handleAddToCart(dish)}>
          Add
        </Button>
      </div>
    </Card>
  );

  return (
    <PortalLayout portal="student">
      <div className="space-y-6">
        <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#FFEDE3]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="orange" dot>
                Anti-Crave Engine
              </Badge>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                Elimination-First Food Discovery
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Filter out what you don&apos;t want using deterministic MongoDB ingredient &amp; time
                queries.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" leftIcon={RotateCcw} onClick={resetAll}>
                Reset
              </Button>
              <Button variant="primary" size="sm" leftIcon={BookmarkPlus} onClick={openSaveModal}>
                Save Current Preset
              </Button>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {builtInPresets.map((preset, idx) => (
            <Card
              key={preset.id}
              hover
              padding="p-4"
              className={`animate-fade-in-up stagger-${(idx % 6) + 1} group cursor-pointer border-slate-200/90 hover:bg-orange-50/30`}
              onClick={() => applyPreset(preset)}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 group-hover:text-[#FC8019]">
                  {preset.name}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[#FC8019]">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{preset.description}</p>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Exclusion &amp; Budget Filters</CardTitle>
              <CardDescription>All selected filters are applied together</CardDescription>
            </div>
          </CardHeader>

          <div className="flex flex-wrap gap-2">
            {EXCLUSION_OPTIONS.map((opt) => {
              const active = exclusions[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => toggleExclusion(opt.key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#FC8019] bg-[#FC8019] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Input
              label="Max Price (₹)"
              type="number"
              min={1}
              placeholder="e.g. 200"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
            <Input
              label="Max Total Time (mins)"
              type="number"
              min={10}
              placeholder="e.g. 30"
              value={maxTotalTimeMins}
              onChange={(e) => setMaxTotalTimeMins(e.target.value)}
            />
            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Strict Verified Only
                </span>
                <input
                  type="checkbox"
                  checked={strictVerifiedOnly}
                  onChange={(e) => setStrictVerifiedOnly(e.target.checked)}
                  className="accent-emerald-600"
                />
              </label>
            </div>
          </div>

          {customPresets.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Your Saved Custom Presets
              </p>
              <div className="flex flex-wrap gap-2">
                {customPresets.map((preset) => (
                  <div
                    key={preset._id}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="font-semibold text-slate-800 hover:text-[#FC8019]"
                    >
                      {preset.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${preset.name}`}
                      onClick={() => openEditModal(preset)}
                      className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${preset.name}`}
                      onClick={() => handleDeletePreset(preset)}
                      className="rounded p-0.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : verifiedDishes.length === 0 && unverifiedDishes.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No Dishes Match All Filters"
            description="Try relaxing your budget, time limit, or exclusion filters."
            actionLabel="Reset Filters"
            onAction={resetAll}
          />
        ) : (
          <div className="space-y-6">
            {verifiedDishes.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
                  Verified Dishes ({verifiedDishes.length})
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {verifiedDishes.map((d, idx) => renderDishCard(d, false, idx))}
                </div>
              </div>
            )}

            {unverifiedDishes.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-700">
                  Unverified Ingredient Metadata ({unverifiedDishes.length})
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {unverifiedDishes.map((d, idx) => renderDishCard(d, true, idx))}
                </div>
              </div>
            )}
          </div>
        )}

        <Modal
          isOpen={presetModalOpen}
          onClose={() => setPresetModalOpen(false)}
          title={editingPresetId ? 'Edit Custom Preset' : 'Save Custom Mood Preset'}
        >
          <form onSubmit={handleSaveOrUpdatePreset} className="space-y-4">
            <Input
              label="Preset Name"
              required
              placeholder="e.g. Post-Lab Light Dinner"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPresetModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingPresetId ? 'Update Preset' : 'Save Preset'}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </PortalLayout>
  );
}
