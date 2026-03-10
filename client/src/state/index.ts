import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface initialStateTypes {
  isSidebarCollapsed: boolean;
  isDarkMode: boolean;
  projectSearchQuery: string;
  interventionSearchQuery: string;
}

const initialState: initialStateTypes = {
  isSidebarCollapsed: false,
  isDarkMode: false,
  projectSearchQuery: "",
  interventionSearchQuery: "",
};

export const globalSlice = createSlice({
  name: "global",
  initialState,
  reducers: {
    setIsSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.isSidebarCollapsed = action.payload;
    },
    setIsDarkMode: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
    },
    setProjectSearchQuery: (state, action: PayloadAction<string>) => {
      state.projectSearchQuery = action.payload;
    },
    setInterventionSearchQuery: (state, action: PayloadAction<string>) => {
      state.interventionSearchQuery = action.payload;
    },
  },
});

export const {
  setIsSidebarCollapsed,
  setIsDarkMode,
  setProjectSearchQuery,
  setInterventionSearchQuery
} = globalSlice.actions;

export default globalSlice.reducer;
