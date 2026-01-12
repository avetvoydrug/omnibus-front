import { useNavigate } from 'react-router-dom';
import './main.css'; 

interface ErrorBoxProps {
    errorMessage: string;
    buttonText?: string; // Необязательный пропс для текста кнопки
    path?: string;
    onButtonClick?: () => void; // Необязательный кастомный обработчик
}

const ErrorBox = ({ 
    errorMessage, 
    buttonText = 'Return to Home',
    path = '/',
    onButtonClick }: ErrorBoxProps) => {
    const navigate = useNavigate();
    
    const handleClick = onButtonClick || (() => navigate(path));

    return (
        <div className="error-container">
            <div className="error-box">
                <div className="error-message">{errorMessage}</div>
                <button onClick={handleClick} className="btn">
                    {buttonText}
                </button>
            </div>
        </div>
    );
    };

export default ErrorBox;