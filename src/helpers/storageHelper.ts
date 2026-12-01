interface ILocalStorage<T> {
  key: string;
  value: T;
  timeInHours: number;
}

export const setWithExpiry = <T>({
  key,
  value,
  timeInHours
}: ILocalStorage<T>) => {
  const expiry = Date.now() + timeInHours * 60 * 60 * 1000;
  localStorage.setItem(key, JSON.stringify({ value, expiry }));
};

export const getWithExpiry = <T>(key: string): T | null => {
  const item = localStorage.getItem(key);
  if (!item) return null;

  try {
    const { value, expiry } = JSON.parse(item);

    if (Date.now() > expiry) {
      localStorage.removeItem(key);
      return null;
    }

    return value as T;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
};
