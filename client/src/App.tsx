import { BrowserRouter, Route, Routes } from "react-router";
import { AppLayout } from "./components/AppLayout";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Results from "./pages/Results";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/results/:id" element={<Results />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}