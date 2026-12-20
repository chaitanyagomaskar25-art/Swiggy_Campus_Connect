import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as cartService from '../services/cartService';

export const loadCart = createAsyncThunk('cart/loadCart', async (_, { rejectWithValue }) => {
  try {
    return await cartService.fetchCart();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addCartItem = createAsyncThunk('cart/addCartItem', async (payload, { rejectWithValue }) => {
  try {
    return await cartService.addToCart(payload);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCartItemQty = createAsyncThunk(
  'cart/updateCartItemQty',
  async ({ foodItemId, qty }, { rejectWithValue }) => {
    try {
      return await cartService.updateCartQty(foodItemId, qty);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (foodItemId, { rejectWithValue }) => {
    try {
      return await cartService.removeCartItem(foodItemId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const clearCart = createAsyncThunk('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    return await cartService.clearCart();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const emptyPricing = { subtotal: 0, gst: 0, packagingFee: 0, deliveryFee: 0, totalAmount: 0 };

const applyCartPayload = (state, action) => {
  state.loading = false;
  state.restaurant = action.payload.restaurant || null;
  state.items = action.payload.items || [];
  state.pricing = action.payload.pricing || emptyPricing;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    restaurant: null,
    items: [],
    pricing: emptyPricing,
    loading: false,
  },
  reducers: {
    resetLocalCart: (state) => {
      state.restaurant = null;
      state.items = [];
      state.pricing = emptyPricing;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadCart.fulfilled, applyCartPayload)
      .addCase(loadCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addCartItem.fulfilled, applyCartPayload)
      .addCase(updateCartItemQty.fulfilled, applyCartPayload)
      .addCase(removeCartItem.fulfilled, applyCartPayload)
      .addCase(clearCart.fulfilled, applyCartPayload);
  },
});

export const { resetLocalCart } = cartSlice.actions;
export default cartSlice.reducer;
