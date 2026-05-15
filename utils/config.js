/**
 * 全局配置
 */

// 后端服务器地址 - 开发环境请修改为你的服务器IP
const BASE_URL = ' 192.168.100.100'

const WS_URL = '192.168.100.100'

export default {
  // HTTP API地址
  baseUrl: BASE_URL,
  // WebSocket地址
  wsUrl: `${WS_URL}/ws/analyze`,
  // 摄像头帧率（每秒发送帧数）
  captureRate: 5,
  // 图片压缩质量 (0-100)
  imageQuality: 40,
  // 图片最大宽度
  imageMaxWidth: 360,
}
