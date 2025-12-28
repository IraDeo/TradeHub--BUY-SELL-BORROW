import { useNavigate } from 'react-router-dom';

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-400 via-pink-300 to-blue-400 overflow-hidden relative flex items-center justify-center">
      {/* Glass UI card */}
      <div className="relative z-10 backdrop-blur-2xl bg-white/20 border border-white/30 rounded-3xl p-8 md:p-12 shadow-2xl max-w-md mx-4">
        <div className="flex flex-col items-center gap-6">
          <h1 className="text-white text-center">Welcome to TradeHub!</h1>
      
          {/* Horizontal buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { label: "Buy", path: "/buy" },
              { label: "Sell", path: "/sell" },
              { label: "Borrow", path: "/borrow" }
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="backdrop-blur-xl bg-white/30 hover:bg-white/40 border border-white/50 rounded-full px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <span className="text-white">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}