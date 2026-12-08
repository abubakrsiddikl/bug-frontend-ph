export const saveToken = (token) => {
    localStorage.setItem("token", token);
    localStorage.removeItem("user_token");
};
export const getToken = () => localStorage.getItem("token") || localStorage.getItem("user_token");
export const clearToken = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_token");
};
