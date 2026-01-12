import { useRef } from "react";
import './roulette.css'

const RouletteOff = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const itemWidth = 150; // Ширина одного элемента рулетки (можно настроить)
    const itemMargin = 10;  // Отступ между элементами
    return (
        <div className="roulette-container">
                <div className="roulette-arrow"> {/* Стрелка по центру */}
                    &#9660;
                </div>
                <div
                    className="roulette-track-disabled"
                    ref={containerRef}
                >
                    <div
                        className={'roulette-item'}
                        style={{ width: itemWidth, marginRight: itemMargin }}
                    >
                        ?
                    </div>
                    <div
                        className={'roulette-item'}
                        style={{ width: itemWidth, marginRight: itemMargin }}
                    >
                        ?
                    </div>
                    <div
                        className={'roulette-item'}
                        style={{ width: itemWidth, marginRight: itemMargin }}
                    >
                        ?
                    </div>
                    <div
                        className={'roulette-item'}
                        style={{ width: itemWidth, marginRight: itemMargin }}
                    >
                        ?
                    </div>
                </div>
            </div>
    )
}


export default RouletteOff;