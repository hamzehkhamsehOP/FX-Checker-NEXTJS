'use client';

import { parseAmount } from '@/lib/amount';
import { errorMessage, fetchJson, isAbortError } from '@/lib/api';
import { Status } from '@/lib/status';
import { createContext, useContext, useEffect, useReducer } from 'react';

const initialState = {
  amount: '1000',
  from: 'USD',
  to: 'JOD',
  rate: null,
  rateDate: null,
  status: Status.LOADING,
  error: null,
};

const ActionType = Object.freeze({
  SET_AMOUNT: 'SET_AMOUNT',
  SET_FROM: 'SET_FROM',
  SET_TO: 'SET_TO',
  SWAP: 'SWAP',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
});

function swapped(state) {
  return {
    ...state,
    from: state.to,
    to: state.from,
    rate: state.rate ? 1 / state.rate : null,
    status: Status.LOADING,
    error: null,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case ActionType.SET_AMOUNT:
      return { ...state, amount: action.amount };
    case ActionType.SET_FROM:
      if (action.code === state.from) return state;
      if (action.code === state.to) return swapped(state);
      return { ...state, from: action.code, rate: null, rateDate: null, status: Status.LOADING, error: null };
    case ActionType.SET_TO:
      if (action.code === state.to) return state;
      if (action.code === state.from) return swapped(state);
      return { ...state, to: action.code, rate: null, rateDate: null, status: Status.LOADING, error: null };
    case ActionType.SWAP:
      return swapped(state);
    case ActionType.FETCH_SUCCESS:
      return { ...state, rate: action.rate, rateDate: action.date, status: Status.SUCCESS, error: null };
    case ActionType.FETCH_ERROR:
      return { ...state, status: Status.ERROR, error: action.error };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

const ConverterContext = createContext(null);

export function ConverterProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { from, to } = state;

  const numeric = parseAmount(state.amount);
  const value = {
    amount: state.amount,
    from: state.from,
    to: state.to,
    rate: state.rate,
    rateDate: state.rateDate,
    status: state.status,
    error: state.error,
    convertedAmount: state.rate !== null && numeric !== null ? numeric * state.rate : null,
    setAmount: (amount) => dispatch({ type: ActionType.SET_AMOUNT, amount }),
    setFrom: (code) => dispatch({ type: ActionType.SET_FROM, code }),
    setTo: (code) => dispatch({ type: ActionType.SET_TO, code }),
    swap: () => dispatch({ type: ActionType.SWAP }),
  };

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ from, to });

    fetchJson(`/api/rate?${params}`, controller.signal)
      .then((data) => dispatch({ type: ActionType.FETCH_SUCCESS, rate: data.rate, date: data.date }))
      .catch((error) => {
        if (isAbortError(error)) return;
        dispatch({ type: ActionType.FETCH_ERROR, error: errorMessage(error) });
      });

    return () => controller.abort();
  }, [from, to]);

  return <ConverterContext.Provider value={value}>{children}</ConverterContext.Provider>;
}

export function useConverter() {
  const context = useContext(ConverterContext);
  if (!context) throw new Error('useConverter must be used inside <ConverterProvider>');
  return context;
}
