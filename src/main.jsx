import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// No StrictMode: the engine and WebGL scene are set up once, imperatively,
// and StrictMode's double-mount in dev would build them twice.
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
