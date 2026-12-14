// 입장 애니메이션: 비행기가 날아가고 "Hi, Fukuoka" 인사 후 사라진다 (CSS만 사용)
export function Intro() {
  return (
    <div
      aria-hidden
      className="animate-intro-out pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-cabin-dark"
      style={{ background: "linear-gradient(145deg, #a88e6c 0%, #c4a882 55%, #d4bfa6 100%)" }}
    >
      <span className="animate-fly absolute text-6xl">✈️</span>
      <div className="animate-rise text-center text-white">
        <p className="font-mono text-sm tracking-[0.3em]">ICN → FUK</p>
        <p className="mt-2 text-5xl font-extrabold">Hi, Fukuoka</p>
      </div>
    </div>
  );
}
