export const parseJson = <T>(t: string | null | undefined): T => {
  if (!t) {
    return {} as T;
  }
  try {
    const data = JSON.parse(t as string) as T;
    return data;
  } catch (e) {
    return {} as T;
  }
};
