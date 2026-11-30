import { createSlice } from "@reduxjs/toolkit"

// the name of the "drawer" in sessionStorage (used here and in store.js)
export const RENTAL_FLOW_STORAGE_KEY = 'rentalFlow';

const emptyState = {
    searchParams : {
        pickupDate: '',
        pickupTime: '',
        returnDate: '',
        returnTime: ''
    },
    selectedCar: null,
    personalDetails :{
        firstName: '',
        lastName: '',
        birthDate: '',
        idNumber: '',
        phone: '',
        licenseNumber: '',
    }
}

// after a page refresh, restore the search and the chosen car (personal details are never stored)
const loadSavedRentalFlow = () => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(RENTAL_FLOW_STORAGE_KEY));
        if (!saved) {
            return emptyState;
        }
        return {
            ...emptyState,
            searchParams: saved.searchParams,
            selectedCar: saved.selectedCar
        };
    } catch {
        return emptyState;
    }
}

const initialState = loadSavedRentalFlow();

const rentalFlowSlice = createSlice({
    name: "rentalFlow",
    initialState,
    reducers: {
        setSearchParams: (state, action) => {
            state.searchParams = { ...state.searchParams, ...action.payload };
        },
        setSelectedCar: (state, action) => {
            state.selectedCar= action.payload;
        },
        setPersonalDetails: (state, action) => {
            state.personalDetails ={...state.personalDetails, ...action.payload} ;
        },
        clearRentalFlow: () => {
            return emptyState;
    }
    }
});

export const { 
  setSearchParams, 
  setSelectedCar, 
  setPersonalDetails, 
  clearRentalFlow 
} = rentalFlowSlice.actions;

export default rentalFlowSlice.reducer;