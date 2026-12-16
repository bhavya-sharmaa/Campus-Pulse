import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchNominalRoll } from '../api/nominalRollApi';

// Async Thunk for consuming 3rd Party Nominal Roll REST API
export const fetchNominalRollThunk = createAsyncThunk(
  'exams/fetchNominalRoll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchNominalRoll();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch nominal roll candidates.');
    }
  }
);

const initialState = {
  nominalRoll: [],
  loading: false,
  error: null,
  activeTab: 'theory', // 'theory' | 'vivas' | 'nominalRoll'
  searchQuery: '',
  batchFilter: 'all',
  eligibilityFilter: 'all',
};

const examsSlice = createSlice({
  name: 'exams',
  initialState,
  reducers: {
    setExamsTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setRollSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setBatchFilter: (state, action) => {
      state.batchFilter = action.payload;
    },
    setEligibilityFilter: (state, action) => {
      state.eligibilityFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNominalRollThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNominalRollThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.nominalRoll = action.payload;
      })
      .addCase(fetchNominalRollThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const {
  setExamsTab,
  setRollSearchQuery,
  setBatchFilter,
  setEligibilityFilter,
} = examsSlice.actions;

export default examsSlice.reducer;
