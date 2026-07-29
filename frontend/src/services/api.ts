import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create Axios Client
const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
});

// Flag to check if we should fall back to localStorage (e.g., if backend is down)
let useLocalFallback = false;

// Initialize and check backend connection
const checkBackend = async () => {
  try {
    await axios.get(`${API_BASE_URL.replace('/api', '')}/health`, { timeout: 2000 });
    useLocalFallback = false;
  } catch (err) {
    console.warn('Backend server not detected. Switching to Local Storage Mocking Fallback.');
    useLocalFallback = true;
  }
};
checkBackend();

// Interfaces
export interface ICalculation {
  _id: string;
  expression: string;
  result: string;
  createdAt: string;
  userIp?: string;
}

export interface ICurrencyConversion {
  _id: string;
  baseCurrency: string;
  targetCurrency: string;
  exchangeRate: number;
  amount: number;
  convertedAmount: number;
  createdAt: string;
}

export interface IAnalytics {
  totalCalculations: number;
  totalConversions: number;
  topCurrencies: { currency: string; count: number }[];
  conversionsByDay: { _id: string; count: number; volume: number }[];
  calculationsByDay: { _id: string; count: number }[];
}

// Local Storage Fallback Helpers
const getLocalCalculations = (): ICalculation[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem('gcc_calculations');
  return data ? JSON.parse(data) : [];
};

const saveLocalCalculations = (calcs: ICalculation[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('gcc_calculations', JSON.stringify(calcs));
};

const getLocalConversions = (): ICurrencyConversion[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem('gcc_conversions');
  return data ? JSON.parse(data) : [];
};

const saveLocalConversions = (convs: ICurrencyConversion[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('gcc_conversions', JSON.stringify(convs));
};

// API Functions
export const api = {
  // Calculations
  getCalculations: async (params: { page?: number; limit?: number; search?: string; sort?: string; order?: 'asc' | 'desc' } = {}) => {
    if (useLocalFallback) {
      let data = getLocalCalculations();
      if (params.search) {
        const query = params.search.toLowerCase();
        data = data.filter(c => c.expression.toLowerCase().includes(query) || c.result.toLowerCase().includes(query));
      }
      // Sorting
      const sortField = (params.sort || 'createdAt') as keyof ICalculation;
      const order = params.order || 'desc';
      data.sort((a, b) => {
        const valA = String(a[sortField] || '');
        const valB = String(b[sortField] || '');
        return order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      });
      // Pagination
      const page = params.page || 1;
      const limit = params.limit || 10;
      const paginated = data.slice((page - 1) * limit, page * limit);
      return {
        meta: {
          total: data.length,
          page,
          limit,
          totalPages: Math.ceil(data.length / limit),
        },
        data: paginated,
      };
    }

    const res = await client.get('/calculations', { params });
    return res.data;
  },

  saveCalculation: async (expression: string, result: string) => {
    if (useLocalFallback) {
      const newCalc: ICalculation = {
        _id: 'local_' + Math.random().toString(36).substr(2, 9),
        expression,
        result,
        createdAt: new Date().toISOString(),
        userIp: '127.0.0.1 (Mocked)',
      };
      const data = getLocalCalculations();
      data.unshift(newCalc);
      saveLocalCalculations(data);
      return newCalc;
    }

    const res = await client.post('/calculations', { expression, result });
    return res.data.data;
  },

  deleteCalculation: async (id: string) => {
    if (useLocalFallback) {
      let data = getLocalCalculations();
      data = data.filter(c => c._id !== id);
      saveLocalCalculations(data);
      return { status: 'success' };
    }

    const res = await client.delete(`/calculations/${id}`);
    return res.data;
  },

  clearCalculations: async () => {
    if (useLocalFallback) {
      saveLocalCalculations([]);
      return { status: 'success' };
    }

    const res = await client.delete('/calculations');
    return res.data;
  },

  // Currency
  convertCurrency: async (baseCurrency: string, targetCurrency: string, amount: number) => {
    if (useLocalFallback) {
      // Fetch rates from open API directly on client if server is down!
      let rate = 1;
      try {
        const ratesRes = await axios.get(`https://open.er-api.com/v6/latest/${baseCurrency}`);
        rate = ratesRes.data.rates[targetCurrency.toUpperCase()] || 1;
      } catch (err) {
        console.error('Failed to fetch client-side rates, using fallback rate 1.0');
      }

      const newConv: ICurrencyConversion = {
        _id: 'local_' + Math.random().toString(36).substr(2, 9),
        baseCurrency,
        targetCurrency,
        exchangeRate: rate,
        amount,
        convertedAmount: amount * rate,
        createdAt: new Date().toISOString(),
      };
      const data = getLocalConversions();
      data.unshift(newConv);
      saveLocalConversions(data);
      return newConv;
    }

    const res = await client.post('/currency', { baseCurrency, targetCurrency, amount });
    return res.data.data;
  },

  getRates: async (base: string) => {
    // If the server is offline or online, we can fetch rates. But fetching directly from open API is a great fallback.
    try {
      if (!useLocalFallback) {
        const res = await client.get(`/currency/rates/${base}`);
        return res.data.rates;
      }
    } catch (err) {
      // Fallback
    }

    // Direct client fallback fetch
    const res = await axios.get(`https://open.er-api.com/v6/latest/${base}`);
    return res.data.rates;
  },

  getCurrencyHistory: async (params: { page?: number; limit?: number; search?: string; sort?: string; order?: 'asc' | 'desc' } = {}) => {
    if (useLocalFallback) {
      let data = getLocalConversions();
      if (params.search) {
        const query = params.search.toLowerCase();
        data = data.filter(c => c.baseCurrency.toLowerCase().includes(query) || c.targetCurrency.toLowerCase().includes(query));
      }
      // Sorting
      const sortField = (params.sort || 'createdAt') as keyof ICurrencyConversion;
      const order = params.order || 'desc';
      data.sort((a, b) => {
        const valA = String(a[sortField] || '');
        const valB = String(b[sortField] || '');
        return order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      });
      // Pagination
      const page = params.page || 1;
      const limit = params.limit || 10;
      const paginated = data.slice((page - 1) * limit, page * limit);
      return {
        meta: {
          total: data.length,
          page,
          limit,
          totalPages: Math.ceil(data.length / limit),
        },
        data: paginated,
      };
    }

    const res = await client.get('/currency/history', { params });
    return res.data;
  },

  deleteConversion: async (id: string) => {
    if (useLocalFallback) {
      let data = getLocalConversions();
      data = data.filter(c => c._id !== id);
      saveLocalConversions(data);
      return { status: 'success' };
    }

    const res = await client.delete(`/currency/${id}`);
    return res.data;
  },

  clearCurrencyHistory: async () => {
    if (useLocalFallback) {
      saveLocalConversions([]);
      return { status: 'success' };
    }

    const res = await client.delete('/currency/history');
    return res.data;
  },

  // Analytics
  getAnalytics: async (): Promise<IAnalytics> => {
    if (useLocalFallback) {
      const calcs = getLocalCalculations();
      const convs = getLocalConversions();

      // Top Currencies
      const counts: Record<string, number> = {};
      convs.forEach(c => {
        counts[c.targetCurrency] = (counts[c.targetCurrency] || 0) + 1;
      });
      const topCurrencies = Object.entries(counts)
        .map(([currency, count]) => ({ currency, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Conversions and calculations aggregated by day
      const last7Days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
      }).reverse();

      const conversionsByDay = last7Days.map(day => {
        const dayConvs = convs.filter(c => c.createdAt.startsWith(day));
        return {
          _id: day,
          count: dayConvs.length,
          volume: dayConvs.reduce((acc, c) => acc + c.amount, 0),
        };
      });

      const calculationsByDay = last7Days.map(day => {
        const dayCalcs = calcs.filter(c => c.createdAt.startsWith(day));
        return {
          _id: day,
          count: dayCalcs.length,
        };
      });

      return {
        totalCalculations: calcs.length,
        totalConversions: convs.length,
        topCurrencies,
        conversionsByDay,
        calculationsByDay,
      };
    }

    const res = await client.get('/analytics');
    return res.data.data;
  },
};
