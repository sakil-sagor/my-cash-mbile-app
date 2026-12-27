type SecureStoreMemory = Map<string, string>;

function getMemory(): SecureStoreMemory {
  const globalStore = globalThis as typeof globalThis & {
    __secureStoreMemory?: SecureStoreMemory;
  };
  if (!globalStore.__secureStoreMemory) {
    globalStore.__secureStoreMemory = new Map<string, string>();
  }
  return globalStore.__secureStoreMemory;
}

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        apiUrl: 'http://localhost:3000',
      },
    },
  },
}));

jest.mock('expo-secure-store', () => {
  const memoryHost = globalThis as typeof globalThis & {
    __secureStoreMemory?: Map<string, string>;
  };

  const memory = (): Map<string, string> => {
    if (!memoryHost.__secureStoreMemory) {
      memoryHost.__secureStoreMemory = new Map<string, string>();
    }
    return memoryHost.__secureStoreMemory;
  };

  return {
    getItemAsync: jest.fn(async (key: string) => memory().get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      memory().set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      memory().delete(key);
    }),
  };
});

export function resetSecureStoreMemory(): void {
  getMemory().clear();
}
