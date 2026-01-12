import { useNavigate } from "react-router-dom";
import '../components/main.css'


export default function NotFound() {
    const navigate = useNavigate();    
    
    return(
        <>
        <div className="container">
            <h1 className="txt">Not Found</h1>
            <button className="btn" onClick={() => navigate("/")}>Go main</button>
            <button className="btn" onClick={() => navigate("/")}>Go main</button>
            <button className="btn" onClick={() => navigate("/")}>Go main</button>
            <button className="btn" onClick={() => navigate("/")}>Go main</button>
            <button className="btn-secondary" onClick={() => navigate("/")}>Go main</button>
        </div>
        </>
    );
}