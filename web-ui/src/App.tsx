// @author Malaz al Mahdi

import { Routes, Route } from "react-router-dom";
import Home          from "./pages/Home";
import Result        from "./pages/Result";
import Diseases      from "./pages/Diseases";
import DiseaseDetail from "./pages/DiseaseDetail";
import Database      from "./pages/Database";
import Analysis      from "./pages/Analysis";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/result" element={<Result />} />
      <Route path="/diseases"         element={<Diseases />} />
      <Route path="/diseases/:id"     element={<DiseaseDetail />} />
      <Route path="/database" element={<Database />} />
      <Route path="/analysis" element={<Analysis />} />
    </Routes>
  );
}

