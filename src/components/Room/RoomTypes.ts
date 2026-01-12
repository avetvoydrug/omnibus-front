
export interface Player {
    id: string;
    name: string;
    avatar_s3_url?: string;
    ready: boolean;
    is_you: boolean;
}

export interface RoomInfo {
    id: string;
    max_players: number;
    bet_amount: number;
    room_name: string;
}
  
export interface RoulettePlayerBox {
    id: string;
    name: string;
    avatar_s3_url: string;
}

export interface RouletteData {
    sequence: RoulettePlayerBox[];
    winner_index: number;
    speed: number;
    winner_id: number;
    winner_spin_ratio: number;
}
  
export interface BalanceBag {
    amount: number;
}
  
export interface GameStartedMessage {
    type: 'game_started';
    sequence: RoulettePlayerBox[];
    winner_index: number;
    speed: number;
    winner_id: number;
    winner_spin_ratio: number;
}
    
export interface GameResultMessage {
    type: 'game_result';
    winner_id: string;
}
  
export interface InitialStateMessage {
    type: 'initial_state';
    players: Player[];
    ready_count: number;
    room_info: RoomInfo;
    balance: number;
}
  
export interface BalanceMessage {
    type: 'balance';
    amount: number
}
  
export interface PlayerJoinedMessage {
    type: 'player_joined';
    player: Player;
}
  
export interface PlayerReadyMessage {
    type: 'player_ready';
    user_id: string;
    ready_count: number;
}

export interface PlayerUnReadyMessage {
    type: 'player_unready';
    user_id: string;
    ready_count: number;
}
  
export interface PlayerLeftMessage {
    type: 'player_left';
    user_id: string;
}
  
export interface ReadyTimerStartedMessage {
    type: 'ready_timer_started';
    duration: number;
    ends_at: number;
}
  
export interface ReadyTimerCancelledMessage {
    type: 'ready_timer_cancelled';
    reason?: string;
}
  
export interface KickedForNotReady {
    type: 'kicked_for_not_ready';
}
  
export interface ErrorMessage {
    type: 'error';
    message: string;
}
  
export type WSMessage = 
    | InitialStateMessage
    | PlayerJoinedMessage
    | PlayerReadyMessage
    | PlayerUnReadyMessage
    | PlayerLeftMessage
    | ReadyTimerStartedMessage
    | ReadyTimerCancelledMessage
    | GameStartedMessage
    | GameResultMessage
    | KickedForNotReady
    | ErrorMessage
    | BalanceMessage;