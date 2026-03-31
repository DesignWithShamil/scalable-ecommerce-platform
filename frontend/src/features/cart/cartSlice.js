// src/features/cart/cartSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  totalQty: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
      state.totalQty = action.payload.reduce(
        (a, i) => a + (i.quantity ?? 1),
        0,
      );
    },
    addToCart: (state, action) => {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.quantity = action.payload.quantity ?? existing.quantity;
      } else {
        state.items.push(action.payload);
      }
      state.totalQty = state.items.reduce((a, i) => a + (i.quantity ?? 1), 0);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      state.totalQty = state.items.reduce((a, i) => a + (i.quantity ?? 1), 0);
    },
    clearCartState: (state) => {
      state.items = [];
      state.totalQty = 0;
    },
  },
});

export const { setCart, addToCart, removeFromCart, clearCartState } =
  cartSlice.actions;
export default cartSlice.reducer;
