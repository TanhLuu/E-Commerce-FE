// src/App.tsx
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { ChatButton } from "../features/chat/components";

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <ChatButton />
    </BrowserRouter>
  );
}

export default App;
