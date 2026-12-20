import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, SkeletonCard } from '../components/ui';
import * as catalogService from '../services/catalogService';
import { addCartItem } from '../store/cartSlice';
import { getDishImage } from '../utils/foodImages';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function FoodDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();
  const [food, setFood] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    catalogService
      .getFoodDetail(id)
      .then((item) => setFood(item))
      .catch((err) => setError(err.message || 'Could not load food item'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!food) return;
    const res = await dispatch(addCartItem({ foodItemId: food._id, qty }));
    if (addCartItem.fulfilled.match(res)) {
      toast.success('Added to Cart', `${qty} × ${food.name} added.`);
    } else if (res.payload?.includes('another restaurant')) {
      const replaced = await dispatch(
        addCartItem({ foodItemId: food._id, qty, replaceCart: true })
      );
      if (addCartItem.fulfilled.match(replaced)) {
        toast.info('Cart Replaced', `Added ${food.name} to a fresh cart.`);
      }
    } else {
      toast.error('Failed to add', res.payload);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
        <Link
          to={food?.restaurantId?._id ? `/restaurants/${food.restaurantId._id}` : '/restaurants'}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200 transition-colors hover:text-[#FC8019]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Menu
        </Link>

        {loading ? (
          <SkeletonCard />
        ) : error ? (
          <Card className="border-rose-200 bg-rose-50">
            <p className="text-sm font-medium text-rose-700">{error}</p>
          </Card>
        ) : food ? (
          <Card className="overflow-hidden p-0">
            <div className="relative h-56 overflow-hidden bg-slate-900 sm:h-64">
              <img
                src={food.imageUrl || getDishImage(food.name, food.ingredientsList)}
                alt={food.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
              <div className="absolute inset-x-6 bottom-5 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={food.isVeg ? 'emerald' : 'rose'}>
                      {food.isVeg ? 'VEG' : 'NON-VEG'}
                    </Badge>
                    <Badge variant={food.dataCompleteness === 'VERIFIED' ? 'emerald' : 'amber'}>
                      {food.dataCompleteness === 'VERIFIED'
                        ? 'VERIFIED INGREDIENT DATA'
                        : 'INCOMPLETE INGREDIENT DATA'}
                    </Badge>
                  </div>
                  <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {food.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-200">{food.restaurantId?.name}</p>
                </div>
                <span className="rounded-2xl bg-[#FC8019] px-4 py-2 text-xl font-extrabold text-white shadow-lg shadow-orange-500/25">
                  {formatINR(food.price)}
                </span>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm leading-relaxed text-slate-700">{food.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                  <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                  {food.prepTimeMinutes} mins prep
                </span>
                {food.containsMaida && <Badge variant="amber">Contains Maida</Badge>}
                {food.isDeepFried && <Badge variant="amber">Deep Fried</Badge>}
                {food.isExtraSpicy && <Badge variant="amber">Extra Spicy</Badge>}
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Ingredients Breakdown
                </p>
                {food.ingredientsList?.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {food.ingredientsList.map((ing) => (
                      <Badge key={ing} variant="neutral">
                        {ing}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-amber-700">
                    Vendor has not provided full ingredient metadata for this dish.
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-sm font-extrabold">{qty}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button size="lg" leftIcon={ShoppingBag} onClick={handleAddToCart}>
                  Add {formatINR(food.price * qty)}
                </Button>
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </PortalLayout>
  );
}
