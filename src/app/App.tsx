// src/App.tsx
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Toaster from "../shared/components/Toaster";
import { ChatButton } from "../features/chat/components";

function App() {
  return (
    <BrowserRouter>
      <Toaster />
      <AppRoutes />
      <ChatButton />
    </BrowserRouter>
  );
}

export default App;
