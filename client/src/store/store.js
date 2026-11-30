
import { configureStore } from "@reduxjs/toolkit";

import rentalReducer from './slices/rentalSlice'
import categoryReducer from './slices/categorySlice'
import carReducer from './slices/carSlice'
import authReducer from './slices/authSlice'
import rentalFlowReducer, { RENTAL_FLOW_STORAGE_KEY } from './slices/rentalFlowSlice'
import userReducer from './slices/userSlice'

 export const store=configureStore({
    reducer:{
        cars: carReducer,
        rentals: rentalReducer,
        categories: categoryReducer,
        auth: authReducer,
        rentalFlow: rentalFlowReducer,
        users: userReducer
    },
})

// save the search and the chosen car on every change, so a page refresh doesn't lose them
store.subscribe(() => {
    const { searchParams, selectedCar } = store.getState().rentalFlow;
    sessionStorage.setItem(RENTAL_FLOW_STORAGE_KEY, JSON.stringify({ searchParams, selectedCar }));
});
