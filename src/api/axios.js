import axios from "axios";
import { API_ORIGIN } from "../constants";

const API = `${API_ORIGIN}/api`;
const api = axios.create({ baseURL: API });

// Attach the access token to every request
api.interceptors.request.use((cfg) => {
    const token = localStorage.getItem("accessToken");
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
});

function forceLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.href = "/login";
}

let refreshPromise = null; // so many failed requests trigger only ONE refresh

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        const isAuthCall = original?.url?.startsWith("/auth/");

        if (error.response?.status === 401 && !original._retry && !isAuthCall) {
            original._retry = true;
            const refreshToken = localStorage.getItem("refreshToken");
            if (!refreshToken) {
                forceLogout();
                return Promise.reject(error);
            }
            try {
                refreshPromise =
                    refreshPromise ||
                    axios
                        .post(`${API}/auth/refresh`, { refreshToken })
                        .finally(() => { refreshPromise = null; });
                const { data } = await refreshPromise;
                localStorage.setItem("accessToken", data.accessToken);
                localStorage.setItem("refreshToken", data.refreshToken);
                original.headers.Authorization = `Bearer ${data.accessToken}`;
                return api(original); // retry the original request
            } catch (e) {
                forceLogout();
                return Promise.reject(e);
            }
        }
        return Promise.reject(error);
    }
);

export const errMsg = (e) =>
    e.response?.data?.message || "Something went wrong. Please try again.";

export default api;