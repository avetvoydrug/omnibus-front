import styled from 'styled-components';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../ts/AuthContext';
import { CgProfile } from 'react-icons/cg';
import { UserStar } from 'lucide-react';

const NaviContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: 1fr;
    width: 100%;
    min-width: 375px;
    height: 50px;
    position: fixed;
    z-index: 1;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    
    @media (min-width: 600px) {
        width: 80%;
        max-width: 500px;
    }

    @media (min-width: 992px) {
        width: 50%;
        max-width: 600px;

    }
`
const NavigationButton = styled.button<{ $isActive?: boolean }>`
    margin: 5px 5px 5px 5px;
    width: 100%;
    font-weight: 1rem;
    color: ${props => props.$isActive ? props.theme.colors.text : 'rgba(217, 217, 217, 0.5)'};
    background: ${props => props.$isActive 
                ? `linear-gradient(135deg, ${props.theme.colors.secondary}, ${props.theme.colors.primary})`
                : props.theme.colors.background
        };
    border-radius: 14px;
    border: 2px solid #555555;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    cursor:pointer;
    transition: all 0.3s ease;

    &:hover {
        color: #fff;
        background: ${props => `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent_secondary})`};
        box-shadow: 0 0 8px ${props => `${props.theme.colors.primary}a0`};
    }
    &:active {
        transform: translateY(-2px);
        color: #fff;
        background: ${props => `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent_secondary})`};
        box-shadow: 0 0 8px ${props => `${props.theme.colors.secondary}a0`};
    }
`
const AdminButton = styled.button<{ $isActive?: boolean }>`
    position: fixed;
    color: ${props => props.$isActive ? props.theme.colors.text : 'rgba(217, 217, 217, 0.5)'};
    background: ${props => props.$isActive 
                ? `linear-gradient(135deg, ${props.theme.colors.secondary}, ${props.theme.colors.primary})`
                : props.theme.colors.background
        };
    border: 2px solid #555555;
    border-radius: 28px;
    background-color: ${props => props.$isActive ? 'rgb(0, 0, 0)' : props.theme.colors.card};
    z-index: 1;
    top: 50%;
    left: 0;
    &:hover {
        color: #fff;
        background: ${props => `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent_secondary})`};
        box-shadow: 0 0 8px ${props => `${props.theme.colors.primary}a0`};
    }
`


export default function Navigation() {
    const navigate = useNavigate();
    const location = useLocation();
    const { loading, isAdmin } = useAuth();
    if (loading) {
        return <div>Loading...</div>;
    };

    return(
        <>
            <NaviContainer>
                <NavigationButton 
                    onClick={() => navigate("/")}
                    $isActive={location.pathname === "/"}
                >
                    <CgProfile/>
                    Profile
                </NavigationButton>
                {
                    isAdmin ? 
                    (
                        <NavigationButton
                            onClick={() => navigate("/admin")}
                            $isActive={location.pathname === "/admin"}
                        >
                            <UserStar size={16}/>
                            Admin
                        </NavigationButton>
                    ) 
                    : 
                    (
                        null
                    )
                }
            </NaviContainer>
        </>
    )
}