/**
 * WebSocket连接管理
 */
import config from './config.js'

class TaichiWebSocket {
  constructor() {
    this.socket = null
    this.isConnected = false
    this.reconnectTimer = null
    this.reconnectCount = 0
    this.maxReconnect = 10
    this.onMessageCallback = null
    this.onStatusCallback = null
    this.heartbeatTimer = null
    this.heartbeatInterval = 15000
  }

  /**
   * 连接WebSocket
   */
  connect(force = false) {
    if (this.socket && this.isConnected && !force) {
      console.log('[WS] 已连接，跳过')
      return
    }

    // 强制重连时先清理旧连接
    if (force && this.socket) {
      try { this.socket.close({}) } catch (e) {}
      this.socket = null
      this.isConnected = false
    }

    this._updateStatus('connecting')

    this.socket = uni.connectSocket({
      url: config.wsUrl,
      success: () => {
        console.log('[WS] 连接请求发送')
      },
      fail: (err) => {
        console.error('[WS] 连接失败:', err)
        this._updateStatus('error')
        this._scheduleReconnect()
      },
    })

    this.socket.onOpen(() => {
      console.log('[WS] 连接成功')
      this.isConnected = true
      this.reconnectCount = 0
      this._updateStatus('connected')
      this._startHeartbeat()
    })

    this.socket.onMessage((res) => {
      try {
        const data = JSON.parse(res.data)
        if (this.onMessageCallback) {
          this.onMessageCallback(data)
        }
      } catch (e) {
        console.error('[WS] 消息解析失败:', e)
      }
    })

    this.socket.onClose(() => {
      console.log('[WS] 连接关闭')
      this.isConnected = false
      this._stopHeartbeat()
      this._updateStatus('disconnected')
      this._scheduleReconnect()
    })

    this.socket.onError((err) => {
      console.error('[WS] 连接错误:', err)
      this.isConnected = false
      this._stopHeartbeat()
      this._updateStatus('error')
    })
  }

  /**
   * 发送帧数据
   */
  sendFrame(imageBase64, moveKey, frameId) {
    if (!this.isConnected || !this.socket) {
      return false
    }

    const payload = JSON.stringify({
      image: imageBase64,
      move_key: moveKey || null,
      frame_id: frameId || 0,
    })

    this.socket.send({
      data: payload,
      fail: (err) => {
        console.error('[WS] 发送失败:', err)
      },
    })

    return true
  }

  /**
   * 设置消息回调
   */
  onMessage(callback) {
    this.onMessageCallback = callback
  }

  /**
   * 设置状态变更回调
   */
  onStatus(callback) {
    this.onStatusCallback = callback
  }

  /**
   * 关闭连接
   */
  close() {
    this._stopHeartbeat()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.socket) {
      this.socket.close({})
      this.socket = null
    }
    this.isConnected = false
    this.reconnectCount = 0
    this._updateStatus('closed')
  }

  /**
   * 自动重连
   */
  _scheduleReconnect() {
    if (this.reconnectCount >= this.maxReconnect) {
      console.log('[WS] 达到最大重连次数')
      this._updateStatus('failed')
      return
    }

    const delay = Math.min(1000 * Math.pow(2, this.reconnectCount), 10000)
    this.reconnectCount++

    console.log(`[WS] ${delay}ms 后重连 (第${this.reconnectCount}次)`)
    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, delay)
  }

  _startHeartbeat() {
    this._stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected && this.socket) {
        this.socket.send({
          data: JSON.stringify({ type: 'ping' }),
          fail: () => {
            console.log('[WS] 心跳发送失败')
          },
        })
      }
    }, this.heartbeatInterval)
  }

  _stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  _updateStatus(status) {
    if (this.onStatusCallback) {
      this.onStatusCallback(status)
    }
  }
}

// 导出单例
const wsInstance = new TaichiWebSocket()
export default wsInstance
