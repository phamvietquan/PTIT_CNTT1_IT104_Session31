import { Route, Routes } from "react-router-dom";
import ArticleManagement from "./components/ArticleManagement ";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<ArticleManagement />} />
      </Routes>
    </>
  );
}

export default App;
