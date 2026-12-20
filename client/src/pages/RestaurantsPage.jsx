import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Store,
  Zap,
} from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SkeletonCard,
} from '../components/ui';
import * as catalogService from '../services/catalogService';
import { getRestaurantImage } from '../utils/foodImages';

const SORT_OPTIONS = [
  { id: 'rating', label: 'Top Rated', icon: Star },
  { id: 'prepTime', label: 'Fastest', icon: Zap },
  { id: 'name', label: 'A–Z', icon: Sparkles },
];

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [q, setQ] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRestaurants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await catalogService.getRestaurants({
        page,
        limit: 9,
        q: q.trim() || undefined,
        cuisine: selectedCuisine || undefined,
        isOpen: openOnly ? 'true' : undefined,
        sort,
      });
      setRestaurants(data.restaurants || []);
      setCategories(data.categories || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Could not load restaurants');
    } finally {
      setLoading(false);
    }
  }, [page, q, selectedCuisine, openOnly, sort]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const hasActiveFilters = Boolean(q.trim() || selectedCuisine || openOnly || sort !== 'rating');

  const resetFilters = () => {
    setQ('');
    setSelectedCuisine('');
    setOpenOnly(false);
    setSort('rating');
    setPage(1);
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-7">
        {/* Editorial Hero Banner with Integrated Search */}
        <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-[#252525] text-white shadow-lg">
          <img
            src="/images/hero-feast.jpg"
            alt="Campus restaurant dining spread"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#252525] via-[#252525]/85 to-[#252525]/50" />

          <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-end">
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-orange-200 backdrop-blur-md">
                <Flame className="h-3.5 w-3.5 text-[#FF5200]" />
                {pagination.total} Campus Kitchens Live
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Order Around Your <span className="text-[#FF5200]">Campus</span>
              </h1>
              <p className="text-sm leading-relaxed text-white/80">
                Real-time menus served from MongoDB with verified Anti-Crave metadata, ratings, and
                prep times.
              </p>
            </div>

            <div className="w-full max-w-md">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-full border border-white/20 bg-white py-3 pl-11 pr-4 text-sm font-medium text-[#252525] placeholder:text-[#999999] shadow-lg focus:border-[#FF5200] focus:outline-none focus:ring-2 focus:ring-[#FF5200]/30"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Sleek Inline Controls: Sort + Open Now + Cuisine Pills */}
        <div className="animate-fade-in-up stagger-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {SORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = sort === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSort(opt.id);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#0F172A] text-white shadow-md'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-orange-50 hover:text-[#FC8019]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#FC8019]' : ''}`} />
                    {opt.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setOpenOnly((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  openOnly
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-emerald-300'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    openOnly ? 'bg-white animate-pulse' : 'bg-emerald-500'
                  }`}
                />
                Open Now
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#FC8019] transition-colors hover:bg-orange-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCuisine('');
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCuisine === ''
                    ? 'bg-[#FC8019] text-white shadow-sm shadow-orange-500/25'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Cuisines
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCuisine(cat === selectedCuisine ? '' : cat);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    selectedCuisine === cat
                      ? 'bg-[#FC8019] text-white shadow-sm shadow-orange-500/25'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <Card className="border-rose-200 bg-rose-50">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-rose-700">{error}</p>
              <Button size="sm" variant="outline" onClick={loadRestaurants}>
                Retry
              </Button>
            </div>
          </Card>
        )}

        {/* Modern Editorial Restaurant Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : restaurants.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No Restaurants Found"
            description="Try clearing your search or cuisine filters."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((rest, idx) => (
              <Link
                key={rest._id}
                to={`/restaurants/${rest._id}`}
                className={`animate-fade-in-up stagger-${(idx % 6) + 1} group block`}
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-slate-100 shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <img
                    src={rest.imageUrl || getRestaurantImage(rest.name, rest.cuisineTags)}
                    alt={rest.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                  <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                    <Badge variant={rest.isOpen ? 'emerald' : 'rose'} dot>
                      {rest.isOpen ? 'Open' : 'Closed'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-emerald-700 shadow-sm">
                      <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                      {rest.rating?.toFixed(1)}
                    </span>
                  </div>

                  <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between text-white">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                      <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                      {rest.prepTimeMinutes} mins
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FC8019] px-3 py-1 text-xs font-bold opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      View Menu <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-base font-extrabold text-slate-900 transition-colors group-hover:text-[#FC8019]">
                      {rest.name}
                    </h2>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#FC8019]" />
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-500">
                    {(rest.cuisineTags || []).join(' · ')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-700 shadow-xs ring-1 ring-slate-200">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
