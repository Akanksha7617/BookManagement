import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BookDashboard from "./BookDashboard";
import "./App.css"; 

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<BookDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
