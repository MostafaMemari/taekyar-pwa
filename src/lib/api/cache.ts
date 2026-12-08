import { mutate } from "swr";

export function clearDataCache() {
  return mutate(() => true, undefined, { revalidate: false });
}
