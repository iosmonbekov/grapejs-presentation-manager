import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SlideEdit } from './pages/slide-edit/SlideEdit.tsx';
import { MutableElementEdit } from './pages/mutable-element-edit/MutableElementEdit.tsx';
import { SlidePreview } from './pages/slide-preview/slide-preview.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <Router>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/slides/new" element={<SlideEdit />} />
      <Route path="/slides/edit/:id" element={<SlideEdit />} />
      <Route path="/mutable-element/new" element={<MutableElementEdit />} />
      <Route path="/mutable-element/edit/:tagName" element={<MutableElementEdit />} />
      <Route path="/slides/preview/:id" element={<SlidePreview />} />
    </Routes>
  </Router>
);
