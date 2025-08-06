import { EXPO_PUBLIC_API_URL } from "@/env";
import * as SecureStore from "expo-secure-store";
import { fetch as expoFetch, FetchRequestInit } from "expo/fetch";

export const fetchWithToken = async (
  path: string,
  options?: FetchRequestInit,
  useNativeFetch: boolean = false
) => {
  const token = await SecureStore.getItemAsync("token");

  if (useNativeFetch) {
    const response = await fetch(`${EXPO_PUBLIC_API_URL}/${path}`, {
      ...options,
      headers: {
        ...options?.headers,
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } else {
    const response = await expoFetch(`${EXPO_PUBLIC_API_URL}/${path}`, {
      ...options,
      headers: {
        ...options?.headers,
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }
};
