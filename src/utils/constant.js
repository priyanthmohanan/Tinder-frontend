// export const BASE_URL = import.meta.env.DEV ? "http://localhost:3000" : "/api";

export const BASE_URL = location.hostname === "localhost" ? "http://localhost:3000" : "/api";