export const endpoints = {
  auth: {
    register: '/api/v1/auth/register',
    login: '/api/v1/auth/login',
    refresh: '/api/v1/auth/refresh',
    google: '/api/v1/auth/google',
    changePassword: '/api/v1/auth/change-password',
  },
  users: {
    me: '/api/v1/users/me',
    updateMe: '/api/v1/users/me',
  },
  categories: {
    list: '/api/v1/categories',
    create: '/api/v1/categories',
    detail: (id: string) => `/api/v1/categories/${id}`,
    update: (id: string) => `/api/v1/categories/${id}`,
    delete: (id: string) => `/api/v1/categories/${id}`,
  },
  transactions: {
    list: '/api/v1/transactions',
    create: '/api/v1/transactions',
    summary: '/api/v1/transactions/summary',
    detail: (id: string) => `/api/v1/transactions/${id}`,
    update: (id: string) => `/api/v1/transactions/${id}`,
    delete: (id: string) => `/api/v1/transactions/${id}`,
  },
} as const;
