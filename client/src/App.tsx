import { Route, Routes } from "react-router-dom"
import ArticleManagement from "./components/ArticleManagement "


function App() {
  return (
    <>
      <Routes >
        <Route path="/list-post" element={<ArticleManagement />}/>
      </Routes>
    </>
  )
}

export default App
