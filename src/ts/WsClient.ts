// src/api/wsClient.ts
type WSEventHandler = (data: any) => void;

class WSClient {
    private socket: WebSocket | null = null;
    private handlers: Record<string, WSEventHandler[]> = {};
    private messageHandlers: WSEventHandler[] = [];
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private isConnecting = false;
    private currentPath: string | null = null;
    private reconnectTimeout: number | null = null;
    private connectionClosedIntentionally = false;

    private closeHandlers: ((event: CloseEvent) => void)[] = []; // ← ДОБАВИТЬ

    onClose(handler: (event: CloseEvent) => void): () => void {
        this.closeHandlers.push(handler);
        return () => {
            this.closeHandlers = this.closeHandlers.filter(h => h !== handler);
        };
    }

    private shouldReconnect(code: number): boolean {
        // Не переподключаться при ошибках доступа и клиентских ошибках
        const nonReconnectableCodes = [
            1008, // POLICY_VIOLATION - доступ запрещен
            1003, // Invalid data
            1007, // Invalid payload
            4000, // Custom application errors
            1006, // Abnormal closure (часто возникает при отказе до accept)
        ];
        
        return !nonReconnectableCodes.includes(code) && 
              !this.connectionClosedIntentionally;
    }

    async connect(path: string): Promise<void> {

        if (this.isConnecting) {
          console.warn('Connection already in progress');
          return;
        }
        // Если уже подключены к этому же пути
        if (this.socket?.readyState === WebSocket.OPEN && this.currentPath === path) {
          console.log('Already connected to', path);
          return;
      }

      this.isConnecting = true;
      this.currentPath = path;
      this.connectionClosedIntentionally = false;

      return new Promise((resolve, reject) => {

          console.log(`Connecting to WebSocket at ${path}...`);
          this.socket = new WebSocket(path);

          this.socket.onopen = () => {
              console.log('WebSocket connected successfully');
              this.reconnectAttempts = 0;
              this.isConnecting = false;
              resolve();
          };

        this.socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.debug('WS message received:', data);
            
            // Вызываем обработчики конкретных типов сообщений
            if (data?.type) {
              (this.handlers[data.type] || []).forEach(handler => handler(data));
            }
            
            // Вызываем общие обработчики сообщений
            this.messageHandlers.forEach(handler => handler(data));
          } catch (e) {
            console.error('Failed to parse WS message:', e, event.data);
          }
        };

        this.socket.onerror = (error) => {
          console.error('WebSocket error:', error);
          this.isConnecting = false;
          
          if (this.reconnectAttempts < this.maxReconnectAttempts && !this.connectionClosedIntentionally) {
            this.scheduleReconnect();
          } else {
            reject(error);
          }
        };

        this.socket.onclose = (event) => {
          console.log(`WebSocket connection closed (code: ${event.code}, reason: ${event.reason})`);
          this.isConnecting = false;
          
          this.closeHandlers.forEach(handler => handler(event));

          if (this.shouldReconnect(event.code) &&
              !this.connectionClosedIntentionally && 
              this.reconnectAttempts < this.maxReconnectAttempts && 
              this.currentPath) {
            this.scheduleReconnect();
          }
        };
      });
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    const delay = this.calculateReconnectDelay();
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
    
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectAttempts++;
      if (this.currentPath) {
        this.connect(this.currentPath).catch(err => {
          console.error('Reconnect failed:', err);
        });
      }
    }, delay);
  }

  private calculateReconnectDelay(): number {
    // Экспоненциальная задержка с ограничением максимум 10 секунд
    return Math.min(10000, Math.pow(2, this.reconnectAttempts) * 1000);
  }

  on(event: string, handler: WSEventHandler): () => void {
    this.handlers[event] = [...(this.handlers[event] || []), handler];
    return () => this.off(event, handler);
  }

  onMessage(handler: WSEventHandler): () => void {
    this.messageHandlers.push(handler);
    return () => {
      this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
    };
  }

  off(event: string, handler: WSEventHandler) {
    this.handlers[event] = (this.handlers[event] || []).filter(h => h !== handler);
  }

  send(type: string, payload?: object) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.error('Cannot send message - WebSocket is not connected');
      return false;
    }
    
    const message = { type, ...payload };
    console.debug('WS sending:', message);
    try {
      this.socket.send(JSON.stringify(message));
      return true;
    } catch (err) {
      console.error('Failed to send message:', err);
      return false;
    }
  }

  disconnect(code?: number, reason?: string) {
    this.connectionClosedIntentionally = true;
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.socket) {
      try {
        if (this.socket.readyState === WebSocket.OPEN) {
          this.socket.close(code || 1000, reason || 'Normal closure');
        } else {
          this.socket.close();
        }
      } catch (err) {
        console.error('Error while closing WebSocket:', err);
      } finally {
        this.socket = null;
      }
    }

    this.isConnecting = false;
    this.reconnectAttempts = 0;
  }

  getState(): 'connecting' | 'open' | 'closed' | 'error' {
    if (this.isConnecting) return 'connecting';
    if (!this.socket) return 'closed';
    switch (this.socket.readyState) {
      case WebSocket.CONNECTING: return 'connecting';
      case WebSocket.OPEN: return 'open';
      case WebSocket.CLOSING: return 'closed';
      case WebSocket.CLOSED: return 'closed';
      default: return 'error';
    }
  }
}

export const wsClient = new WSClient();