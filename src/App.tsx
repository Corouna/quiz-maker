import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import BuilderPage from './features/builder/page';
import PlayerPage from './features/player/page';
import ResultPage from './features/result/page';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <div className="border-b bg-white">
          <div className="max-w-4xl mx-auto px-4 py-3 flex gap-6 text-sm">
            <Link to="/" className="text-gray-700 hover:text-blue-600">
              Builder
            </Link>
            <Link to="/quiz" className="text-gray-700 hover:text-blue-600">
              Player
            </Link>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<BuilderPage />} />
            <Route path="/quiz/:id?" element={<PlayerPage />} />
            <Route path="/result/:id" element={<ResultPage />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}