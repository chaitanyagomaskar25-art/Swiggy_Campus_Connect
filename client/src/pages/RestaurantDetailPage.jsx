import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Minus, Plus, Search, ShoppingBag, Star, Utensils } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  SkeletonCard,
} from '../components/ui';
import * as catalogService from '../services/catalogService';
import { addCartItem, updateCartItemQty } from '../store/cartSlice';
import { getDishImage } from '../utils/foodImages';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();
  const cartItems = useSelector((state) => state.cart.items || []);
  const cartTotal = useSelector((state) => state.cart.pricing?.totalAmount || 0);
  const cartCount = cartItems.reduce((sum, entry) => sum + (entry.qty || 0), 0);
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await catalogService.getRestaurantDetail(id, {
        q: q.trim() || undefined,
        isVeg: vegOnly ? 'true' : undefined,
      });
      setRestaurant(data.restaurant);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Could not load restaurant menu');
    } finally {
      setLoading(false);
    }
  }, [id, q, vegOnly]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const getCartQty = (foodId) => {
    const found = cartItems.find((entry) => entry.foodItem?._id === foodId);
    return found ? found.qty : 0;
  };

  const handleAdd = async (food) => {
    const res = await dispatch(addCartItem({ foodItemId: food._id, qty: 1 }));
    if (addCartItem.fulfilled.match(res)) {
      toast.success('Added to Cart', `${food.name} added.`);
    } else if (res.payload?.includes('another restaurant')) {
      const replaced = await dispatch(
        addCartItem({ foodItemId: food._id, qty: 1, replaceCart: true })
      );
      if (addCartItem.fulfilled.match(replaced)) {
        toast.info('Cart Replaced', `Started fresh cart with ${food.name}.`);
      }
    } else {
      toast.error('Could not add item', res.payload);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-6">
        <Link
          to="/restaurants"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200 transition-colors hover:text-[#FC8019]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Restaurants
        </Link>

        {restaurant && (
          <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-7">
            <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFEDE3]" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge variant={restaurant.isOpen ? 'emerald' : 'rose'} dot>
                  {restaurant.isOpen ? 'Open for Campus Delivery' : 'Currently Closed'}
                </Badge>
                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                  {restaurant.name}
                </h1>
                <p className="mt-1 text-xs text-[#777777]">
                  {(restaurant.cuisineTags || []).join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-[#F0E5DE] bg-[#FFF8F4] px-4 py-2.5 text-sm font-bold">
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <Star className="h-4 w-4 fill-emerald-500 text-emerald-500" />
                  {restaurant.rating?.toFixed(1)}
                </span>
                <span className="h-4 w-px bg-[#F0E5DE]" />
                <span className="inline-flex items-center gap-1 text-[#FF5200]">
                  <Clock className="h-4 w-4" />
                  {restaurant.prepTimeMinutes} mins
                </span>
              </div>
            </div>
          </section>
        )}

        <Card padding="p-4" className="animate-fade-in-up stagger-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                leftIcon={Search}
                placeholder="Search dishes in this menu..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Pure Veg Only
            </label>
          </div>
        </Card>

        {error && (
          <Card className="border-rose-200 bg-rose-50">
            <p className="text-sm font-medium text-rose-700">{error}</p>
          </Card>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="No Matching Dishes"
            description="Try adjusting your menu search or veg filter."
            actionLabel="Show All Dishes"
            onAction={() => {
              setQ('');
              setVegOnly(false);
            }}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((food, idx) => {
              const qty = getCartQty(food._id);
              return (
                <Card
                  key={food._id}
                  hover
                  className={`animate-fade-in-up stagger-${(idx % 6) + 1} flex flex-col justify-between overflow-hidden p-0`}
                >
                  <div>
                    <div className="relative h-36 overflow-hidden bg-slate-100">
                      <img
                        src={food.imageUrl || getDishImage(food.name, food.ingredientsList)}
                        alt={food.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                        <Badge variant={food.isVeg ? 'emerald' : 'rose'}>
                          {food.isVeg ? 'VEG' : 'NON-VEG'}
                        </Badge>
                        <Badge
                          variant={food.dataCompleteness === 'VERIFIED' ? 'emerald' : 'amber'}
                        >
                          {food.dataCompleteness}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-3 p-5 pb-2">
                      <div>
                        <Link
                          to={`/foods/${food._id}`}
                          className="block text-base font-bold text-slate-900 transition-colors hover:text-[#FC8019]"
                        >
                          {food.name}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {food.description}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-xl bg-orange-50 px-2.5 py-1 text-base font-extrabold text-[#C25705]">
                        {formatINR(food.price)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
                    <Link
                      to={`/foods/${food._id}`}
                      className="text-xs font-semibold text-[#FC8019] hover:underline"
                    >
                      View Ingredients →
                    </Link>

                    {qty === 0 ? (
                      <Button size="sm" leftIcon={ShoppingBag} onClick={() => handleAdd(food)}>
                        Add
                      </Button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-2 py-1 shadow-xs">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            dispatch(updateCartItemQty({ foodItemId: food._id, qty: qty - 1 }))
                          }
                          className="rounded-lg p-1 text-[#C25705] transition-colors hover:bg-orange-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-bold text-[#C25705]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            dispatch(updateCartItemQty({ foodItemId: food._id, qty: qty + 1 }))
                          }
                          className="rounded-lg p-1 text-[#C25705] transition-colors hover:bg-orange-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Sticky Mini-Cart Bar */}
        {cartCount > 0 && (
          <div className="sticky bottom-18 z-20 lg:bottom-4">
            <Link
              to="/cart"
              className="animate-fade-in-up flex items-center justify-between gap-4 rounded-2xl bg-[#FF5200] px-5 py-3.5 text-white shadow-xl shadow-[#FF5200]/30 transition-transform hover:scale-[1.01]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-extrabold">
                    {cartCount} item{cartCount > 1 ? 's' : ''} added
                  </p>
                  <p className="text-xs text-white/85">Total {formatINR(cartTotal)} (incl. fees)</p>
                </div>
              </div>
              <span className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#FF5200]">
                View Cart →
              </span>
            </Link>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
