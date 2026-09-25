// Must load first: records OAuth errors from the URL before Supabase clears it.
import "./lib/oauthRedirect";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const redirectParams = new URLSearchParams(window.location.search);
const redirectedPath = redirectParams.get("__redirect");

if (redirectedPath) {
	const decodedPath = decodeURIComponent(redirectedPath);
	window.history.replaceState({}, "", decodedPath);
}

const storedTheme = window.localStorage.getItem("theme");
const initialTheme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "light";
document.documentElement.classList.toggle("dark", initialTheme === "dark");

createRoot(document.getElementById("root")!).render(<App />);
