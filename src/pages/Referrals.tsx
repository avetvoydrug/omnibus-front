// pages/ReferralsTreePage.tsx
import React, { useState, useEffect, useRef, type JSX, useLayoutEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { Copy, Users, GitBranch, Calendar, User, Sparkles, Share2, CheckCheck } from 'lucide-react';
import api from '../ts/api';
import { useCopyToClipboard } from '../helpers/func/useCopyToClipboard';
import { useNotification } from '../components/contexts/Notifications';
import Navigation from '../components/Navigation/Navi';
import { ThemeSwitcher } from '../components/ThemeSwitcher/ThemeSwitcher';
import { fadeIn, PageContainer, Title } from '../helpers/styles/base';
// Анимации

const scaleIn = keyframes`
  from { 
    opacity: 0;
    transform: scale(0.8);
  }
  to { 
    opacity: 1;
    transform: scale(1);
  }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const connectionFlow = keyframes`
  0% { 
    stroke-dashoffset: 10;
    opacity: 0.7;
  }
  50% { 
    opacity: 1;
  }
  100% { 
    stroke-dashoffset: -10;
    opacity: 0.7;
  }
`;

// Стилизованные компоненты

const HeaderCard = styled.div`
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  padding: 30px;
  width: 95%;
  max-width: 800px;
  margin-bottom: 30px;
  animation: ${fadeIn} 0.6s ease-out;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, 
      ${props => props.theme.colors.gradient[0]},
      ${props => props.theme.colors.gradient[1]},
      ${props => props.theme.colors.gradient[2]}
    );
  }
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.text}90;
  text-align: center;
  margin: 0 0 25px 0;
  font-size: 1.1rem;
  line-height: 1.5;
`;

const ReferralCodeSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 16px;
  border: 1px solid ${props => props.theme.colors.primary}30;
`;

const CodeLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.text};
  font-weight: 600;
  font-size: 1rem;
`;

const CodeContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  border: 2px solid ${props => props.theme.colors.primary}40;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
    animation: ${pulse} 0.6s ease-in-out;
  }
`;

const CodeText = styled.code`
    color: ${props => props.theme.colors.primary};
    font-family: 'Courier New', monospace;
    font-size: 1.2rem;
    font-weight: bold;
    letter-spacing: 1px;
`;
/* color: ${props => props.$isCopied ? '#000' : props.theme.colors.primary}; */

const CopyButton = styled.button<{ $isCopied: boolean }>`
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid ${props => props.theme.colors.primary}40;
    border-radius: 8px;
    color: ${props => props.theme.colors.primary};
    padding: 8px 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-weight: 600;

    &:hover {
        background: ${props => props.theme.colors.primary}20;
    }
`;

const TreeContainer = styled.div`
  width: 100%;
  min-height: 600px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  padding: 40px 20px;
  position: relative;
  overflow: auto;
  animation: ${fadeIn} 0.6s ease-out;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, 
      ${props => props.theme.colors.gradient[0]},
      ${props => props.theme.colors.gradient[1]},
      ${props => props.theme.colors.gradient[2]}
    );
  }
`;

const TreeTitle = styled.h2`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: ${props => props.theme.colors.primary};
    font-size: 1.8rem;
    margin: 0 0 30px 0;
    text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

const TreeWrapper = styled.div`
    display: flex;
    justify-content: center;
    position: relative;
    min-height: 500px;
`;

const TreeLevel = styled.div<{ $level: number }>`
    display: flex;
    justify-content: center;
    gap: 60px;
    margin-bottom: ${props => props.$level > 0 ? '80px' : '0'};
    position: relative;
    flex-wrap: wrap;
`;

const TreeNodeContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

const ChildrenContainer = styled.div`
    display: flex;
    gap: 40px;
    margin-top: 20px;
    position: relative;
`;

const ConnectionLines = styled.svg`
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 100;
`;

const ConnectionLine = styled.line`
    stroke: ${props => props.theme.colors.primary}40;
    stroke-width: 2;
    stroke-dasharray: 5, 5;
    animation: ${connectionFlow} 3s linear infinite;
`;

const UserNode = styled.div<{ $level: number; $isRoot: boolean }>`
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: ${props => props.$isRoot ? '25px' : '20px'};
    background: ${props => props.$isRoot 
        ? `linear-gradient(135deg, ${props.theme.colors.primary}10 25%, ${props.theme.colors.secondary}ff, ${props.theme.colors.primary}10 75%)`
        : `linear-gradient(135deg, ${props.theme.colors.card}, rgba(0, 0, 0, 0.4))`
    };
    border: 2px solid ${props => props.$isRoot 
        ? props.theme.colors.secondary 
        : props.theme.colors.primary}40;
    border-radius: ${props => props.$isRoot ? '25px' : '20px'};
    color: ${props => props.$isRoot ? '#000' : props.theme.colors.text};
    min-width: ${props => props.$isRoot ? '180px' : '160px'};
    transition: all 0.3s ease;
    cursor: pointer;
    z-index: 2;
    animation: ${scaleIn} 0.5s ease-out;

    &:hover {
        transform: translateY(-5px) scale(1.05);
        border-color: ${props => props.theme.colors.primary};
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
        
        &::before {
            content: '';
            position: absolute;
            top: -2px;
            left: -2px;
            right: -2px;
            bottom: -2px;
            border-radius: inherit;
            background: linear-gradient(235deg, 
                ${props => props.theme.colors.primary}30, 
                ${props => props.theme.colors.secondary}30
            );
            z-index: -1;
        }
    }
`;

const UserAvatar = styled.div<{ $isRoot: boolean, $backgroundImage: string }>`
    width: ${props => props.$isRoot ? '70px' : '50px'};
    height: ${props => props.$isRoot ? '70px' : '50px'};
    border-radius: 50%;
    background: ${props => props.$isRoot 
        ? 'rgba(255, 255, 255, 0.9)'
        : `linear-gradient(135deg, ${props.theme.colors.primary}10, ${props.theme.colors.accent_secondary})`
    };
    background-size: cover; /* или contain в зависимости от нужного эффекта */
    background-position: center;
    background-repeat: no-repeat;
    background-image: ${props => props.$backgroundImage 
        ? `url(${props.$backgroundImage})` 
        : 'none'
    };

    display: flex;
    align-items: center;
    justify-content: center;
    color: ${props => props.$isRoot ? '#000' : '#fff'};
    font-weight: bold;
    font-size: ${props => props.$isRoot ? '1.4rem' : '1.1rem'};
    border: 2px solid ${props => props.$isRoot 
        ? `${props.theme.colors.secondary}ff` 
        : props.theme.colors.text};
`;

const UserName = styled.div<{ $isRoot: boolean }>`
    font-weight: bold;
    font-size: ${props => props.$isRoot ? '1.2rem' : '1rem'};
    text-align: center;
    color: ${props => props.$isRoot ? '#000' : props.theme.colors.primary};
`;

const UserUsername = styled.div`
    color: ${props => props.theme.colors.text}80;
    font-size: 0.8rem;
    text-align: center;
`;

const LevelBadge = styled.div<{ $level: number }>`
    position: absolute;
    top: -8px;
    right: -8px;
    background: ${props => {
        const colors = [
            'linear-gradient(135deg, #4ECDC4, #44A08D)',
            'linear-gradient(135deg, #FF6B6B, #C44569)',
            'linear-gradient(135deg, #F5D062, #E67E22)',
            'linear-gradient(135deg, #9D4EDD, #7B2CBF)',
            'linear-gradient(135deg, #00F5FF, #0099FF)',
        ];
        return colors[props.$level] || colors[0];
    }};
    color: #000;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: bold;
    min-width: 20px;
    text-align: center;
`;

const NodeTooltip = styled.div<{ $isVisible: boolean }>`
    position: absolute;
    bottom: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
    background: ${props => props.theme.colors.card};
    border: 1px solid ${props => props.theme.colors.primary}40;
    border-radius: 12px;
    padding: 15px;
    color: ${props => props.theme.colors.text};
    font-size: 0.8rem;
    min-width: 200px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(10px);
    z-index: 1000;
    opacity: ${props => props.$isVisible ? 1 : 0};
    visibility: ${props => props.$isVisible ? 'visible' : 'hidden'};
    transition: all 0.3s ease;
    animation: ${scaleIn} 0.2s ease-out;
`;

const TooltipDetail = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
    
    &:last-child {
        margin-bottom: 0;
    }
`;

const StatsCard = styled.div`
    display: flex;
    justify-content: space-around;
    gap: 20px;
    margin-top: 30px;
    padding: 20px;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 16px;
    border: 1px solid ${props => props.theme.colors.primary}30;
`;

const StatItem = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: ${props => props.theme.colors.text};
`;

const StatValue = styled.div`
    font-size: 1.5rem;
    font-weight: bold;
    color: ${props => props.theme.colors.primary};
`;

const StatLabel = styled.div`
    font-size: 0.9rem;
    color: ${props => props.theme.colors.text}80;
`;

const Loading = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 15px;
    padding: 60px 20px;
    color: ${props => props.theme.colors.primary};
    text-align: center;
`;

const ErrorMessage = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 20px;
    background: linear-gradient(135deg, #ff6b6b20, #ff450020);
    border: 1px solid #ff6b6b;
    border-radius: 16px;
    color: #ff6b6b;
    font-weight: 600;
    margin-bottom: 20px;
    animation: ${fadeIn} 0.4s ease-out;
`;

const EmptyState = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    padding: 60px 20px;
    text-align: center;
    color: ${props => props.theme.colors.text}80;
`;

const EmptyIcon = styled(Share2)`
    width: 80px;
    height: 80px;
    color: ${props => props.theme.colors.primary}60;
`;

// Интерфейсы
interface ReferralUserInfo {
    username?: string;
    first_name?: string;
    last_name?: string;
    avatar_s3_url?: string;
}

interface ReferralNode {
    user_id: string;
    level: number;
    referral_registration_date?: string;
    user_info: ReferralUserInfo;
    children: ReferralNode[];
}

interface ReferralTreeResponse {
    root: ReferralNode;
    total_referrals: number;
    max_depth: number;
}

// Хук для отслеживания позиций узлов
const useNodePositions = () => {
    const positions = useRef(new Map<string, { x: number; y: number; width: number; height: number }>());
    const containerRef = useRef<HTMLDivElement>(null);

    const updatePosition = (nodeId: string, rect: DOMRect) => {
        if (!containerRef.current) return;
        
        const containerRect = containerRef.current.getBoundingClientRect();
        positions.current.set(nodeId, {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2,
            width: rect.width,
            height: rect.height
        });
    };

    const getPosition = (nodeId: string) => {
        return positions.current.get(nodeId);
    };

    const clearPositions = () => {
        positions.current.clear();
    };

    return { updatePosition, getPosition, clearPositions, containerRef };
};

// Компонент узла дерева с рекурсивной отрисовкой детей
const TreeNode: React.FC<{ 
    node: ReferralNode; 
    level: number;
    isRoot: boolean;
    onPositionUpdate: (nodeId: string, rect: DOMRect) => void;
}> = ({ node, level, isRoot = false, onPositionUpdate }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const nodeRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (nodeRef.current) {
            const rect = nodeRef.current.getBoundingClientRect();
            onPositionUpdate(node.user_id, rect);
        }
    });
    useEffect(() => {
        const observer = new ResizeObserver(() => {
            if (nodeRef.current) {
                const rect = nodeRef.current.getBoundingClientRect();
                onPositionUpdate(node.user_id, rect);
            }
        });

        if (nodeRef.current) {
            observer.observe(nodeRef.current);
        }

        return () => observer.disconnect();
    }, [node.user_id, onPositionUpdate]);

    const getInitials = (firstName?: string, lastName?: string): string => {
        const first = firstName?.charAt(0) || '';
        const last = lastName?.charAt(0) || '';
        return (first + last).toUpperCase() || 'U';
    };

    const formatDate = (dateString?: string): string => {
        if (!dateString) return 'Не указано';
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const displayName = node.user_info.first_name && node.user_info.last_name 
        ? `${node.user_info.first_name} ${node.user_info.last_name}`
        : 'Not Exist';
    return (
        <TreeNodeContainer>
        <UserNode 
            ref={nodeRef}
            $level={level}
            $isRoot={isRoot}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            {!isRoot && <LevelBadge $level={level}>L{level}</LevelBadge>}
            
            <UserAvatar $isRoot={isRoot} $backgroundImage={node.user_info.avatar_s3_url}>
                {!node.user_info.avatar_s3_url && getInitials(node.user_info.first_name, node.user_info.last_name)}
            </UserAvatar>
            
            <UserName $isRoot={isRoot}>{displayName}</UserName>
            
            {node.user_info.username && (
            <UserUsername>@{node.user_info.username}</UserUsername>
            )}

            <NodeTooltip $isVisible={showTooltip}>
            {node.user_info.username && (
                <TooltipDetail>
                <User size={12} />
                <strong>Username:</strong> @{node.user_info.username}
                </TooltipDetail>
            )}
            {node.referral_registration_date && (
                <TooltipDetail>
                <Calendar size={12} />
                <strong>Дата регистрации:</strong> {formatDate(node.referral_registration_date)}
                </TooltipDetail>
            )}
            <TooltipDetail>
                <GitBranch size={12} />
                <strong>Уровень:</strong> {level}
            </TooltipDetail>
            </NodeTooltip>
        </UserNode>

        {node.children.length > 0 && (
            <ChildrenContainer>
            {node.children.map((child) => (
                <TreeNode 
                    key={child.user_id} 
                    node={child} 
                    level={level + 1}
                    onPositionUpdate={onPositionUpdate}
                    isRoot={false}
                />
            ))}
            </ChildrenContainer>
        )}
        </TreeNodeContainer>
    );
    };

// Компонент для отрисовки связей между узлами
const TreeConnections: React.FC<{
    nodes: ReferralNode[];
    getNodePosition: (nodeId: string) => { x: number; y: number; width: number; height: number } | undefined;
}> = ({ nodes, getNodePosition }) => {
    const renderConnections = (node: ReferralNode): JSX.Element[] => {
        const connections: JSX.Element[] = [];
        const parentPos = getNodePosition(node.user_id);

        if (!parentPos) {
            return connections;
        }

        node.children.forEach(child => {
            const childPos = getNodePosition(child.user_id);
            console.log(`parent=${node.user_id}; parentPos=${[parentPos?.x, parentPos?.y, parentPos?.height, parentPos?.width]}`)
            console.log(`child=${child.user_id}; childPos=${[childPos?.x, childPos?.y, childPos?.height, childPos?.width]}`)
            if (parentPos && childPos) {
                connections.push(
                    <ConnectionLine
                        key={`${node.user_id}-${child.user_id}`}
                        x1={parentPos.x}
                        y1={parentPos.y + parentPos.height / 2}
                        x2={childPos.x}
                        y2={childPos.y - childPos.height / 2}
                    />
                );
            }
            console.log(`connectionsLength=${[connections.length]}`)

            // Рекурсивно рендерим связи для детей
            connections.push(...renderConnections(child));
        });

        return connections;
    };

    return (
        <ConnectionLines>
        {nodes.map(node => renderConnections(node))}
        </ConnectionLines>
    );
};

// Основной компонент
const ReferralsTreePage: React.FC = () => {
    const [referralTree, setReferralTree] = useState<ReferralTreeResponse | null>(null);
    const [userReferralCode, setUserReferralCode] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { copyToClipboard, isCopied } = useCopyToClipboard();
    const { showNotification } = useNotification();

    useEffect(() => {
        fetchUserReferrals();
    }, []);

    const fetchUserReferrals = async () => {
        try {
            setLoading(true);
            setError(null);

            // Предполагаем, что бэкенд теперь возвращает древовидную структуру
            console.log(`Making API request`)
            const response = await api.get<ReferralTreeResponse>('v1/referral-relations/user-referrals', {});
            const response_code = await api.get<string>('v1/user-referral-code', {});
            setReferralTree(response.data);
            setUserReferralCode(response_code.data);

        } 
        catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка загрузки реферальной сети');
            showNotification({
                type: 'error',
                message: 'Не удалось загрузить реферальное дерево',
                position: 'bottom-right'
            });
        } 
        finally {
            setLoading(false);
        }
    };

    const handleCopyCode = async () => {
        const success = await copyToClipboard(userReferralCode);
        if (success) {
            showNotification({
                type: 'success',
                message: 'Реферальный код скопирован!',
                position: 'bottom-right'
            });
        }
    };

    const { updatePosition, getPosition, clearPositions, containerRef } = useNodePositions();

    useEffect(() => {
        const handleResize = () => {
            clearPositions();
            // Принудительно обновляем позиции после ресайза
            setTimeout(() => {
                // Здесь можно добавить логику для принудительного обновления позиций
            }, 100);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [clearPositions]);

    const handlePositionUpdate = (nodeId: string, rect: DOMRect) => {
        updatePosition(nodeId, rect);
    };

  if (loading) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <HeaderCard>
            <Title>Моя реферальная сеть</Title>
            <Loading>
              <Sparkles size={40} className="spinner" />
              <div>Загрузка реферального дерева...</div>
            </Loading>
          </HeaderCard>
        </PageContainer>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <ThemeSwitcher/>
      <PageContainer>
        <HeaderCard>
          <Title>Моя реферальная сеть</Title>
          <Subtitle>
            Визуализация вашей реферальной сети в виде дерева
          </Subtitle>
          
          <ReferralCodeSection>
            <CodeLabel>
              <Copy size={18} />
              Ваш реферальный код
            </CodeLabel>
            <CodeContainer onClick={handleCopyCode}>
              <CodeText>{userReferralCode}</CodeText>
              <CopyButton $isCopied={isCopied}>
                {isCopied ? <CheckCheck size={16}/> : <Copy size={16} />}
              </CopyButton>
            </CodeContainer>
          </ReferralCodeSection>
        </HeaderCard>

        {error && (
          <ErrorMessage>
            <Sparkles size={20} />
            {error}
          </ErrorMessage>
        )}

        {!referralTree ? (
          <TreeContainer>
            <EmptyState>
              <EmptyIcon />
              <div>
                <h3 style={{ color: '#fff', marginBottom: '8px' }}>Рефералов пока нет</h3>
                <p>Поделитесь своим реферальным кодом, чтобы построить дерево рефералов!</p>
              </div>
            </EmptyState>
          </TreeContainer>
        ) : (
          <TreeContainer>
            <TreeTitle>
              <GitBranch size={24} />
              Дерево реферальной сети
            </TreeTitle>

            <TreeWrapper ref={containerRef}>
              <TreeConnections 
                nodes={[referralTree.root]} 
                getNodePosition={getPosition} 
              />
              <TreeNode 
                node={referralTree.root} 
                level={0} 
                isRoot={true}
                onPositionUpdate={handlePositionUpdate}
              />
            </TreeWrapper>

            <StatsCard>
              <StatItem>
                <StatValue>{referralTree.total_referrals}</StatValue>
                <StatLabel>Всего рефералов</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{referralTree.max_depth}</StatValue>
                <StatLabel>Макс. глубина</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>
                  {referralTree.root.children.length}
                </StatValue>
                <StatLabel>Прямые рефералы</StatLabel>
              </StatItem>
            </StatsCard>
          </TreeContainer>
        )}
      </PageContainer>
    </>
  );
};

export default ReferralsTreePage;