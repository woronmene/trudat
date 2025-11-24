import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

interface WebSocketClient {
  ws: WebSocket;
  userId: string;
  pollNumber: number;
}

class WebSocketManager {
  private wss: WebSocketServer;
  private clients: WebSocketClient[] = [];

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server });
    this.setupWebSocketServer();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket) => {
      ws.on('message', (message: string) => {
        try {
          const data = JSON.parse(message);
          this.handleMessage(ws, data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        this.handleClientDisconnect(ws);
      });
    });
  }

  private handleMessage(ws: WebSocket, data: any) {
    switch (data.type) {
      case 'JOIN':
        this.handleJoin(ws, data);
        break;
      case 'LEAVE':
        this.handleLeave(data);
        break;
      default:
        console.warn('Unknown message type:', data.type);
    }
  }

  private handleJoin(ws: WebSocket, data: { userId: string; pollNumber: number }) {
    // Remove any existing connection for this user and poll
    this.clients = this.clients.filter(
      client => !(client.userId === data.userId && client.pollNumber === data.pollNumber)
    );

    // Add the new connection
    this.clients.push({ ws, userId: data.userId, pollNumber: data.pollNumber });

    // Broadcast join message
    this.broadcastToPoll(data.pollNumber, {
      type: 'user_joined',
      userId: data.userId,
      timestamp: new Date().toISOString()
    });
  }

  private handleLeave(data: { userId: string; pollNumber: number }) {
    // Remove the connection
    this.clients = this.clients.filter(
      client => !(client.userId === data.userId && client.pollNumber === data.pollNumber)
    );

    // Broadcast leave message
    this.broadcastToPoll(data.pollNumber, {
      type: 'user_left',
      userId: data.userId,
      timestamp: new Date().toISOString()
    });
  }

  private handleClientDisconnect(ws: WebSocket) {
    const client = this.clients.find(c => c.ws === ws);
    if (client) {
      this.handleLeave({
        userId: client.userId,
        pollNumber: client.pollNumber,
      });
    }
  }

  private broadcastToPoll(pollNumber: number, message: any) {
    const pollClients = this.clients.filter(client => client.pollNumber === pollNumber);
    pollClients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(message));
      }
    });
  }

  public getActiveUsers(pollNumber: number): string[] {
    return this.clients
      .filter(client => client.pollNumber === pollNumber)
      .map(client => client.userId);
  }
}

let wsManager: WebSocketManager | null = null;

export function initializeWebSocket(server: Server) {
  if (!wsManager) {
    wsManager = new WebSocketManager(server);
  }
  return wsManager;
}

export function getWebSocketManager() {
  if (!wsManager) {
    throw new Error('WebSocket manager not initialized');
  }
  return wsManager;
} 