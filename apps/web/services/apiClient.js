import HttpClient from "./utils/HttpClient";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL não está definida. Copie apps/web/.env.example para apps/web/.env.local.",
  );
}

const apiClient = new HttpClient(apiUrl);

export default apiClient;
