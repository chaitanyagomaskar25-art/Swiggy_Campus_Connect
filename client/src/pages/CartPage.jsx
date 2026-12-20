import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Minus, Plus, Receipt, ShoppingCart, Trash2, Wallet } from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, EmptyState, SkeletonCard } from '../components/ui';
import * as orderService from '../services/orderService';
import * as paymentService from '../services/paymentService';
import { restoreSession } from '../store/authSlice';
import {
  clearCart,
  loadCart,
  removeCartItem,
  updateCartItemQty,
} from '../store/cartSlice';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { restaurant, items, pricing, loading } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(loadCart());
  }, [dispatch]);

  const handleClear = async () => {
    await dispatch(clearCart());
    toast.info('Cart Cleared', 'All items removed from your cart.');
  };

  return (
    <PortalLayout portal="student">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="animate-fade-in-up flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm">
          <div>
            <Badge variant="orange" dot>
              Persisted Cart
            </Badge>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
              Your Campus Cart
            </h1>
            {restaurant && (
              <p className="mt-1 text-sm text-[#777777]">Ordering from {restaurant.name}</p>
            )}
          </div>
          {items.length > 0 && (
            <Button variant="outline" size="sm" leftIcon={Trash2} onClick={handleClear}>
              Clear Cart
            </Button>
          )}
        </section>

        {loading ? (
          <SkeletonCard />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your Cart is Empty"
            description="Browse campus restaurants and add dishes to see live GST, packaging, and delivery fee calculations."
            actionLabel="Browse Restaurants"
            onAction={() => navigate('/restaurants')}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              {items.map(({ foodItem, qty, lineTotal }, idx) => (
                <Card
                  key={foodItem._id}
                  hover
                  padding="p-4"
                  className={`animate-fade-in-up stagger-${(idx % 6) + 1}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">{foodItem.name}</h2>
                      <p className="text-xs text-slate-500">{formatINR(foodItem.price)} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            dispatch(updateCartItemQty({ foodItemId: foodItem._id, qty: qty - 1 }))
                          }
                          className="rounded-lg p-1 text-slate-600 transition-colors hover:bg-white hover:text-[#FC8019]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-bold">{qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            dispatch(updateCartItemQty({ foodItemId: foodItem._id, qty: qty + 1 }))
                          }
                          className="rounded-lg p-1 text-slate-600 transition-colors hover:bg-white hover:text-[#FC8019]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="min-w-[3.5rem] text-right text-sm font-extrabold text-slate-900">
                        {formatINR(lineTotal)}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => dispatch(removeCartItem(foodItem._id))}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="animate-fade-in-up stagger-2 h-fit border-slate-200/90 shadow-md">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Receipt className="h-4 w-4 text-[#FC8019]" />
                Bill Details
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>Item Subtotal</dt>
                  <dd className="font-semibold text-slate-900">{formatINR(pricing.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Packaging Fee</dt>
                  <dd className="font-semibold text-slate-900">{formatINR(pricing.packagingFee)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>GST (5%)</dt>
                  <dd className="font-semibold text-slate-900">{formatINR(pricing.gst)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery Fee</dt>
                  <dd className="font-semibold text-emerald-600">
                    {pricing.deliveryFee === 0 ? 'FREE' : formatINR(pricing.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                  <dt>To Pay</dt>
                  <dd className="text-[#FC8019]">{formatINR(pricing.totalAmount)}</dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2.5">
                <Button
                  variant="primary"
                  className="w-full"
                  leftIcon={Wallet}
                  onClick={async () => {
                    try {
                      const order = await orderService.placeSoloOrder({
                        paymentMethod: 'SWIGGY_MONEY',
                      });
                      await dispatch(loadCart());
                      await dispatch(restoreSession());
                      toast.success('Order Placed!', `Order ${order.orderNumber} paid via Swiggy Money.`);
                      navigate(`/orders/${order._id}`);
                    } catch (err) {
                      toast.error('Checkout Failed', err.message);
                    }
                  }}
                >
                  Pay with Swiggy Money
                </Button>
                <Button
                  variant="dark"
                  className="w-full"
                  leftIcon={CreditCard}
                  onClick={async () => {
                    try {
                      const order = await orderService.placeSoloOrder({
                        paymentMethod: 'RAZORPAY_TEST',
                      });
                      const rzp = await paymentService.createRazorpayOrder({
                        amount: order.totalAmount,
                        purpose: 'ORDER_PAYMENT',
                        orderId: order._id,
                      });
                      await paymentService.verifyRazorpayPayment({
                        razorpay_order_id: rzp.razorpayOrder.id,
                        razorpay_payment_id: `pay_test_${Date.now()}`,
                        razorpay_signature: 'simulated_test_signature',
                        amount: order.totalAmount,
                        purpose: 'ORDER_PAYMENT',
                        orderId: order._id,
                      });
                      await dispatch(loadCart());
                      toast.success('Razorpay Test Paid!', `Order ${order.orderNumber} confirmed.`);
                      navigate(`/orders/${order._id}`);
                    } catch (err) {
                      toast.error('Razorpay Checkout Failed', err.message);
                    }
                  }}
                >
                  Pay via Razorpay (Test Mode)
                </Button>
                <Link to="/restaurants" className="block">
                  <Button variant="outline" className="w-full">
                    Add More Items
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
