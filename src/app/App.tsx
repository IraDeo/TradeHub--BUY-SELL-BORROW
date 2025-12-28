import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ItemsProvider } from './context/ItemsContext';
import { HomePage } from './components/HomePage';
import { BuyPage } from './components/BuyPage';
import { SellPage } from './components/SellPage';
import { BorrowPage } from './components/BorrowPage';

export default function App() {
  return (
    <ItemsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/buy" element={<BuyPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/borrow" element={<BorrowPage />} />
        </Routes>
      </BrowserRouter>
    </ItemsProvider>
  );
}