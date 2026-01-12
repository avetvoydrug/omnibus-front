import { useRef, useState, useCallback, useEffect } from "react";

export const HorizontalWheel: React.FC<{
    rouletteData: RouletteData | null;
    onSpinEnd: () => void;
}> = ({ rouletteData, onSpinEnd }) => {
    const wheelRef = useRef<HTMLDivElement>(null);
    const itemWidth = 120;
    const requestRef = useRef<number | null>(null);
    const [highlightIndex, setHighlightIndex] = useState<number | null>(null);
    const startTimeRef = useRef<number | null>(null);
    const totalDuration = 5000; // 5 секунд на всю анимацию
    const totalPosition = useRef<number | null>(null);

    const animate = useCallback((timestamp: number) => {
        if (!wheelRef.current || !rouletteData) return;

        if (!startTimeRef.current) {
            startTimeRef.current = timestamp;
        }

        const elapsed = timestamp - startTimeRef.current;
        const progress = Math.min(elapsed / totalDuration, 1);

        // Гарантированная остановка на winner_index
        if (progress >= 1) {
            const sss = 1 - Math.pow(1 - progress, 3);
            const whilee = rouletteData.winner_index * itemWidth + itemWidth * 10;
            const uuu = sss * whilee;
            // wheelRef.current.style.transition = 'transform 0.5s ease-out';
            wheelRef.current.style.transform = `translateX(${-uuu}px)`;
            
            setHighlightIndex(rouletteData.winner_index);
            setTimeout(onSpinEnd, 1000); // Скрыть через 1 секунду
            return;
        }

        // Плавное движение с замедлением
        const easeOut = 1 - Math.pow(1 - progress, 3); // Кубическое замедление
        const totalDistance = rouletteData.winner_index * itemWidth + itemWidth * 10; // Проезжаем winner_index + 10 элементов
        const currentPosition = totalDistance * easeOut;
        if (!totalPosition.current) {
          totalPosition.current = currentPosition
        }
        
        wheelRef.current.style.transform = `translateX(${-currentPosition}px)`;
        requestRef.current = requestAnimationFrame(animate);
    }, [rouletteData, onSpinEnd]);

    useEffect(() => {
        if (!rouletteData) return;

        // Сброс состояния
        if (wheelRef.current) {
            wheelRef.current.style.transition = 'none';
            wheelRef.current.style.transform = 'translateX(0)';
        }
        totalPosition.current = null;
        startTimeRef.current = null;
        setHighlightIndex(null);

        // Запуск анимации
        requestRef.current = requestAnimationFrame(animate);

        return () => {
            if (requestRef.current) {
                cancelAnimationFrame(requestRef.current);
            }
        };
    }, [rouletteData, animate]);

    if (!rouletteData) return null;

    return (
        <div className="wheel-overlay">
            <div className="horizontal-wheel-container">
                <div className="wheel-arrow"></div>
                <div className="wheel-track">
                    <div ref={wheelRef} className="wheel-items">
                        {rouletteData.sequence.map((player, index) => (
                            <div 
                                key={`${player.id}-${index}`}
                                className={`wheel-item ${
                                    highlightIndex === index ? 'winner' : ''
                                }`}
                            >
                                {player.name}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};