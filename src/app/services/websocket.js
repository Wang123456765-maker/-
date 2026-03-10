/**
 * WebSocket 实时推送服务
 * 用于接收会议室状态、预订变更等实时消息
 */

class WebSocketService {
  constructor() {
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.subscribers = new Map();
    this.isConnecting = false;
  }

  /**
   * 连接 WebSocket
   */
  connect(url = 'ws://localhost:8080/ws') {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
      console.log('[WebSocket] 已连接或正在连接');
      return;
    }

    this.isConnecting = true;

    try {
      // 模拟 WebSocket 连接（实际项目中替换为真实 URL）
      console.log('[WebSocket] 正在连接...', url);
      
      // 由于浏览器环境限制，我们模拟 WebSocket 连接
      this.simulateConnection();
      
      this.reconnectAttempts = 0;
      this.isConnecting = false;
    } catch (error) {
      console.error('[WebSocket] 连接失败:', error);
      this.isConnecting = false;
      this.handleReconnect();
    }
  }

  /**
   * 模拟 WebSocket 连接（用于演示）
   */
  simulateConnection() {
    console.log('[WebSocket] ✅ 连接成功（模拟）');
    
    this.ws = {
      readyState: 1, // OPEN
      close: () => {
        console.log('[WebSocket] 连接关闭');
      }
    };

    // 触发连接成功回调
    this.notifySubscribers('connection', { status: 'connected' });

    // 模拟定期推送会议室状态更新
    this.startMockUpdates();
  }

  /**
   * 启动模拟数据推送
   */
  startMockUpdates() {
    // 每 5-10 秒随机推送一次状态更新
    this.updateInterval = setInterval(() => {
      const mockUpdate = this.generateMockUpdate();
      this.notifySubscribers('room-status', mockUpdate);
    }, Math.random() * 5000 + 5000);

    // 每 15-30 秒随机推送一次异常预警
    this.anomalyInterval = setInterval(() => {
      const mockAnomaly = this.generateMockAnomaly();
      this.notifySubscribers('anomaly', mockAnomaly);
    }, Math.random() * 15000 + 15000);
  }

  /**
   * 生成模拟的会议室状态更新
   */
  generateMockUpdate() {
    const roomIds = [101, 102, 103, 104, 201, 202, 203, 301, 302, 303, 401, 402, 403];
    const statuses = ['idle', 'occupied', 'upcoming', 'idle', 'idle', 'maintenance', 'fault']; // 空闲概率更高
    const roomId = roomIds[Math.floor(Math.random() * roomIds.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    const update = {
      roomId,
      status,
      timestamp: new Date().toISOString(),
    };

    if (status === 'occupied' || status === 'upcoming') {
      update.currentMeeting = {
        id: Math.floor(Math.random() * 1000),
        title: ['产品评审会', '技术分享', '团队周会', '客户演示'][Math.floor(Math.random() * 4)],
        organizer: ['张三', '李四', '王五'][Math.floor(Math.random() * 3)],
        startTime: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        endTime: new Date(Date.now() + Math.random() * 3600000).toISOString(),
        participants: Math.floor(Math.random() * 8) + 2,
      };
    }

    return update;
  }

  /**
   * 生成模拟的异常预警
   */
  generateMockAnomaly() {
    const anomalyTypes = ['overtime', 'overcapacity', 'noshow'];
    const type = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
    const roomIds = [101, 102, 103, 201, 202, 203, 301, 302, 303, 401];
    const roomId = roomIds[Math.floor(Math.random() * roomIds.length)];

    return {
      id: Date.now(),
      type,
      roomId,
      roomName: `${Math.floor(roomId / 100)}F-${roomId % 100}会议室`,
      message: this.getAnomalyMessage(type),
      timestamp: new Date().toISOString(),
      severity: type === 'overtime' ? 'warning' : 'error',
    };
  }

  /**
   * 获取异常消息
   */
  getAnomalyMessage(type) {
    const messages = {
      overtime: `会议已超时 ${Math.floor(Math.random() * 30 + 5)} 分钟`,
      overcapacity: '参会人数超过容量限制',
      noshow: '会议开始 15 分钟仍无人入场',
    };
    return messages[type] || '未知异常';
  }

  /**
   * 订阅主题
   */
  subscribe(topic, callback) {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set());
    }
    this.subscribers.get(topic).add(callback);

    // 返回取消订阅函数
    return () => {
      this.unsubscribe(topic, callback);
    };
  }

  /**
   * 取消订阅
   */
  unsubscribe(topic, callback) {
    if (this.subscribers.has(topic)) {
      this.subscribers.get(topic).delete(callback);
    }
  }

  /**
   * 通知订阅者
   */
  notifySubscribers(topic, data) {
    if (this.subscribers.has(topic)) {
      this.subscribers.get(topic).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('[WebSocket] 回调执行失败:', error);
        }
      });
    }
  }

  /**
   * 发送消息
   */
  send(topic, data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ topic, data });
      this.ws.send(message);
      console.log('[WebSocket] 发送消息:', topic, data);
    } else {
      console.warn('[WebSocket] 连接未就绪，无法发送消息');
    }
  }

  /**
   * 重连机制
   */
  handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] 达到最大重连次数');
      this.notifySubscribers('error', { message: '连接失败，请刷新页面重试' });
      return;
    }

    this.reconnectAttempts++;
    console.log(`[WebSocket] ${this.reconnectDelay / 1000}秒后尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    if (this.anomalyInterval) {
      clearInterval(this.anomalyInterval);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    console.log('[WebSocket] 已断开连接');
  }

  /**
   * 获取连接状态
   */
  isConnected() {
    return this.ws?.readyState === 1; // WebSocket.OPEN
  }
}

// 单例模式
const websocketService = new WebSocketService();

export default websocketService;