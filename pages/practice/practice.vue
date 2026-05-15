<template>
  <view class="practice-page">
    <!-- 顶部状态栏 -->
    <view class="top-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="top-bar-content">
        <view class="back-btn" @tap="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="top-title">{{ currentMoveName || '自动识别' }}</text>
        <view class="ws-status" :class="wsStatus">
          <view class="ws-dot"></view>
        </view>
      </view>
    </view>

    <!-- 摄像头区域 -->
    <view class="camera-wrapper">
      <camera
        class="camera"
        device-position="front"
        flash="off"
        resolution="medium"
        @error="onCameraError"
      />

      <!-- Canvas用于抓帧 -->
      <canvas
        canvas-id="frameCanvas"
        id="frameCanvas"
        class="hidden-canvas"
        :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      />

      <!-- 骨架覆盖层 -->
      <canvas
        canvas-id="skeletonCanvas"
        id="skeletonCanvas"
        class="skeleton-overlay"
      />

      <!-- 实时评分 -->
      <view class="score-overlay" v-if="isAnalyzing && currentScore >= 0">
        <view class="score-circle" :class="scoreLevel">
          <text class="score-value">{{ Math.round(currentScore) }}</text>
          <text class="score-label">分</text>
        </view>
      </view>

      <!-- 当前检测到的动作 -->
      <view class="detected-move" v-if="isAnalyzing && detectedMoveName">
        <text class="detected-move-text">{{ detectedMoveName }}</text>
      </view>

      <!-- 处理时间 -->
      <view class="process-info" v-if="isAnalyzing && processTime > 0">
        <text class="process-time">{{ processTime }}ms</text>
      </view>

      <!-- 未检测到人体提示 -->
      <view class="no-body-tip" v-if="isAnalyzing && showNoBodyTip">
        <text class="no-body-text">请将全身置于画面中</text>
      </view>
    </view>

    <!-- 纠错反馈区域 -->
    <view class="correction-panel">
      <!-- 控制按钮 -->
      <view class="control-bar">
        <view
          class="control-btn"
          :class="{ active: isAnalyzing }"
          @tap="toggleAnalysis"
        >
          <text class="control-btn-text">
            {{ isAnalyzing ? '停止分析' : '开始分析' }}
          </text>
        </view>

        <view class="control-btn secondary" @tap="switchCamera" v-if="isAnalyzing">
          <text class="control-btn-text">翻转</text>
        </view>
      </view>

      <!-- 纠错摘要 -->
      <view class="summary-bar" v-if="summary">
        <text class="summary-text">{{ summary }}</text>
      </view>

      <!-- 纠错详情列表 -->
      <scroll-view scroll-y class="correction-list" v-if="corrections.length > 0">
        <view
          class="correction-item"
          v-for="(item, index) in corrections"
          :key="index"
          :class="item.severity"
        >
          <view class="correction-header">
            <view class="severity-badge" :class="item.severity">
              <text class="severity-text">
                {{ item.severity === 'high' ? '严重' :
                   item.severity === 'medium' ? '中等' : '轻微' }}
              </text>
            </view>
            <text class="joint-name">{{ item.joint_cn_name }}</text>
            <text class="deviation-text">偏差 {{ item.deviation }}°</text>
          </view>
          <text class="correction-message">{{ item.message }}</text>
          <view class="angle-bar">
            <text class="angle-info">当前: {{ item.current_angle }}°</text>
            <text class="angle-info target">目标: {{ item.target_angle }}°</text>
          </view>
        </view>
      </scroll-view>

      <!-- 无纠错时的提示 -->
      <view class="empty-state" v-if="isAnalyzing && corrections.length === 0 && currentScore >= 80">
        <text class="empty-icon">✅</text>
        <text class="empty-text">动作标准，继续保持！</text>
      </view>

      <view class="empty-state" v-if="!isAnalyzing">
        <text class="empty-icon">📷</text>
        <text class="empty-text">点击"开始分析"启动AI纠错</text>
      </view>
    </view>
  </view>
</template>

<script>
import wsClient from '../../utils/websocket.js'
import config from '../../utils/config.js'

// 骨架连接线定义
const SKELETON_CONNECTIONS = [
  [11, 12], // 肩膀连线
  [11, 13], [13, 15], // 左臂
  [12, 14], [14, 16], // 右臂
  [11, 23], [12, 24], // 躯干
  [23, 24], // 髋部连线
  [23, 25], [25, 27], // 左腿
  [24, 26], [26, 28], // 右腿
]

export default {
  data() {
    return {
      // 页面参数
      moveKey: '',
      currentMoveName: '',
      mode: 'specific', // 'specific' 或 'auto'

      // 状态
      isAnalyzing: false,
      wsStatus: 'disconnected',
      cameraPosition: 'front',
      statusBarHeight: 44,

      // Canvas尺寸
      canvasWidth: 360,
      canvasHeight: 480,

      // 分析结果
      currentScore: -1,
      detectedMoveName: '',
      corrections: [],
      summary: '',
      processTime: 0,
      skeleton: [],
      showNoBodyTip: false,

      // 帧控制
      frameId: 0,
      captureTimer: null,
      cameraContext: null,
      frameListener: null,
    }
  },

  computed: {
    scoreLevel() {
      if (this.currentScore >= 85) return 'excellent'
      if (this.currentScore >= 70) return 'good'
      if (this.currentScore >= 50) return 'fair'
      return 'poor'
    },
  },

  onLoad(options) {
    this.moveKey = options.moveKey || ''
    this.currentMoveName = options.moveName ? decodeURIComponent(options.moveName) : ''
    this.mode = options.mode || (this.moveKey ? 'specific' : 'auto')

    // 获取状态栏高度
    const sysInfo = uni.getSystemInfoSync()
    this.statusBarHeight = sysInfo.statusBarHeight || 44

    this.initCamera()
    this.initWebSocket()
  },

  onUnload() {
    this.stopAnalysis()
    wsClient.close()
  },

  methods: {
    /** 初始化摄像头 */
    initCamera() {
      this.cameraContext = uni.createCameraContext()
    },

    /** 初始化WebSocket */
    initWebSocket() {
      wsClient.onStatus((status) => {
        this.wsStatus = status
      })

      wsClient.onMessage((data) => {
        this.handleAnalysisResult(data)
      })

      // 同步当前连接状态（单例可能已连接）
      if (wsClient.isConnected) {
        this.wsStatus = 'connected'
      } else {
        wsClient.connect()
      }
    },

    /** 开始/停止分析 */
    toggleAnalysis() {
      if (this.isAnalyzing) {
        this.stopAnalysis()
      } else {
        this.startAnalysis()
      }
    },

    /** 开始分析 */
    startAnalysis() {
      if (this.wsStatus !== 'connected') {
        uni.showToast({ title: '正在连接AI服务...', icon: 'loading' })
        // 强制重连，清理可能的僵死连接
        wsClient.connect(true)
        // 等待连接成功后自动开始
        const waitConnect = setInterval(() => {
          if (this.wsStatus === 'connected') {
            clearInterval(waitConnect)
            uni.hideToast()
            this._doStartAnalysis()
          }
        }, 300)
        // 最多等5秒
        setTimeout(() => {
          clearInterval(waitConnect)
          if (this.wsStatus !== 'connected') {
            uni.showToast({ title: 'AI服务连接失败，请重试', icon: 'none' })
          }
        }, 5000)
        return
      }

      this._doStartAnalysis()
    },

    /** 实际启动分析 */
    _doStartAnalysis() {

      this.isAnalyzing = true
      this.currentScore = -1
      this.corrections = []
      this.summary = ''
      this.frameId = 0

      // 定时抓帧
      const interval = Math.floor(1000 / config.captureRate)
      this.captureTimer = setInterval(() => {
        this.captureFrame()
      }, interval)
    },

    /** 停止分析 */
    stopAnalysis() {
      this.isAnalyzing = false
      if (this.captureTimer) {
        clearInterval(this.captureTimer)
        this.captureTimer = null
      }
    },

    /** 抓取摄像头帧 */
    captureFrame() {
      if (!this.cameraContext || !this.isAnalyzing) return

      this.cameraContext.takePhoto({
        quality: 'low',
        success: (res) => {
          this.processFrame(res.tempImagePath)
        },
        fail: (err) => {
          console.error('抓帧失败:', err)
        },
      })
    },

    /** 处理帧：压缩并发送 */
    processFrame(imagePath) {
      // 读取图片并压缩为base64
      uni.compressImage({
        src: imagePath,
        quality: config.imageQuality,
        compressedWidth: config.imageMaxWidth,
        success: (compRes) => {
          // 读取压缩后的文件为base64
          // #ifdef MP-WEIXIN
          const fs = uni.getFileSystemManager()
          fs.readFile({
            filePath: compRes.tempFilePath,
            encoding: 'base64',
            success: (readRes) => {
              this.sendToServer(`data:image/jpeg;base64,${readRes.data}`)
            },
            fail: (err) => {
              console.error('读取文件失败:', err)
            },
          })
          // #endif

          // #ifndef MP-WEIXIN
          // 非微信平台的处理（H5等）
          uni.getFileInfo({
            filePath: compRes.tempFilePath,
            success: () => {
              // 使用canvas方式处理
              this.canvasConvert(compRes.tempFilePath)
            },
          })
          // #endif
        },
        fail: () => {
          // 压缩失败时直接使用原图
          // #ifdef MP-WEIXIN
          const fs = uni.getFileSystemManager()
          fs.readFile({
            filePath: imagePath,
            encoding: 'base64',
            success: (readRes) => {
              this.sendToServer(`data:image/jpeg;base64,${readRes.data}`)
            },
          })
          // #endif
        },
      })
    },

    /** Canvas方式转换（非微信平台备用） */
    canvasConvert(imagePath) {
      const ctx = uni.createCanvasContext('frameCanvas', this)
      ctx.drawImage(imagePath, 0, 0, this.canvasWidth, this.canvasHeight)
      ctx.draw(false, () => {
        uni.canvasToTempFilePath({
          canvasId: 'frameCanvas',
          fileType: 'jpg',
          quality: config.imageQuality / 100,
          success: (res) => {
            const fs = uni.getFileSystemManager()
            fs.readFile({
              filePath: res.tempFilePath,
              encoding: 'base64',
              success: (readRes) => {
                this.sendToServer(`data:image/jpeg;base64,${readRes.data}`)
              },
            })
          },
        }, this)
      })
    },

    /** 发送帧到服务器 */
    sendToServer(imageBase64) {
      this.frameId++
      const moveKey = this.mode === 'specific' ? this.moveKey : null
      wsClient.sendFrame(imageBase64, moveKey, this.frameId)
    },

    /** 处理分析结果 */
    handleAnalysisResult(data) {
      if (!data.success) {
        if (data.message === '未检测到人体') {
          this.showNoBodyTip = true
          setTimeout(() => { this.showNoBodyTip = false }, 2000)
        }
        return
      }

      this.showNoBodyTip = false
      this.currentScore = data.score || 0
      this.detectedMoveName = data.move_name || ''
      this.corrections = data.corrections || []
      this.summary = data.summary || ''
      this.processTime = data.process_time_ms || 0
      this.skeleton = data.skeleton || []

      // 绘制骨架
      if (this.skeleton.length > 0) {
        this.drawSkeleton()
      }
    },

    /** 绘制骨架叠加层 */
    drawSkeleton() {
      const ctx = uni.createCanvasContext('skeletonCanvas', this)
      const sysInfo = uni.getSystemInfoSync()
      const cw = sysInfo.windowWidth
      const ch = cw * 4 / 3 // 摄像头4:3比例

      ctx.clearRect(0, 0, cw, ch)

      const points = {}
      this.skeleton.forEach((p) => {
        // 前置摄像头镜像翻转
        points[p.id] = {
          x: (1 - p.x) * cw,
          y: p.y * ch,
        }
      })

      // 绘制连接线
      ctx.setLineWidth(3)
      SKELETON_CONNECTIONS.forEach(([a, b]) => {
        if (points[a] && points[b]) {
          // 根据是否有纠错变色
          const hasError = this.corrections.some(
            (c) => this.isJointInConnection(c.joint_name, a, b)
          )
          ctx.setStrokeStyle(hasError ? '#e94560' : '#00d2a0')
          ctx.beginPath()
          ctx.moveTo(points[a].x, points[a].y)
          ctx.lineTo(points[b].x, points[b].y)
          ctx.stroke()
        }
      })

      // 绘制关节点
      Object.entries(points).forEach(([id, pos]) => {
        const hasError = this.corrections.some(
          (c) => this.isJointRelated(c.joint_name, parseInt(id))
        )
        ctx.setFillStyle(hasError ? '#e94560' : '#00d2a0')
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, 4, 0, 2 * Math.PI)
        ctx.fill()
      })

      ctx.draw()
    },

    /** 判断关节是否在连接线中 */
    isJointInConnection(jointName, idA, idB) {
      const jointMap = {
        'left_shoulder': 11, 'right_shoulder': 12,
        'left_elbow': 13, 'right_elbow': 14,
        'left_wrist': 15, 'right_wrist': 16,
        'left_hip': 23, 'right_hip': 24,
        'left_knee': 25, 'right_knee': 26,
        'left_ankle': 27, 'right_ankle': 28,
      }
      const jointId = jointMap[jointName]
      return jointId === idA || jointId === idB
    },

    /** 判断关节点是否与纠错关联 */
    isJointRelated(jointName, pointId) {
      const jointMap = {
        'left_shoulder': [11], 'right_shoulder': [12],
        'left_elbow': [13], 'right_elbow': [14],
        'left_wrist': [15], 'right_wrist': [16],
        'left_hip': [23], 'right_hip': [24],
        'left_knee': [25], 'right_knee': [26],
        'left_ankle': [27], 'right_ankle': [28],
        'spine': [11, 12, 23, 24],
      }
      const ids = jointMap[jointName] || []
      return ids.includes(pointId)
    },

    /** 切换前后摄像头 */
    switchCamera() {
      this.cameraPosition = this.cameraPosition === 'front' ? 'back' : 'front'
    },

    /** 摄像头错误 */
    onCameraError(e) {
      console.error('摄像头错误:', e)
      uni.showToast({ title: '摄像头打开失败', icon: 'none' })
    },

    /** 返回 */
    goBack() {
      this.stopAnalysis()
      uni.navigateBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.practice-page {
  min-height: 100vh;
  background: #0f0f23;
  display: flex;
  flex-direction: column;
}

/* 顶部栏 */
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(15, 15, 35, 0.85);
  backdrop-filter: blur(20px);
}

.top-bar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 24rpx;
  height: 88rpx;
}

.back-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 48rpx;
  color: #ffffff;
}

.top-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

.ws-status {
  width: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ws-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #6a6a7a;
}

.ws-status.connected .ws-dot {
  background: #00d2a0;
  box-shadow: 0 0 12rpx rgba(0, 210, 160, 0.5);
}

.ws-status.connecting .ws-dot {
  background: #f5a623;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  50% { opacity: 0.3; }
}

/* 摄像头区域 */
.camera-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  margin-top: 132rpx;
}

.camera {
  width: 100%;
  height: 100%;
}

.hidden-canvas {
  position: fixed;
  left: -9999px;
  top: -9999px;
}

.skeleton-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 实时评分 */
.score-overlay {
  position: absolute;
  top: 24rpx;
  right: 24rpx;
}

.score-circle {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border: 4rpx solid;
}

.score-circle.excellent {
  border-color: #00d2a0;
}

.score-circle.good {
  border-color: #4ecdc4;
}

.score-circle.fair {
  border-color: #f5a623;
}

.score-circle.poor {
  border-color: #e94560;
}

.score-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.score-label {
  font-size: 20rpx;
  color: #a0a0b0;
}

/* 检测到的动作 */
.detected-move {
  position: absolute;
  top: 24rpx;
  left: 24rpx;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 30rpx;
  padding: 12rpx 24rpx;
}

.detected-move-text {
  font-size: 26rpx;
  color: #ffffff;
}

/* 处理时间 */
.process-info {
  position: absolute;
  bottom: 24rpx;
  right: 24rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 20rpx;
  padding: 8rpx 16rpx;
}

.process-time {
  font-size: 22rpx;
  color: #a0a0b0;
}

/* 未检测到人体 */
.no-body-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(233, 69, 96, 0.85);
  border-radius: 16rpx;
  padding: 20rpx 40rpx;
}

.no-body-text {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 600;
}

/* 纠错面板 */
.correction-panel {
  flex: 1;
  padding: 24rpx;
  background: #0f0f23;
}

.control-bar {
  display: flex;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.control-btn {
  flex: 1;
  background: linear-gradient(135deg, #e94560, #c23152);
  border-radius: 50rpx;
  padding: 22rpx;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(233, 69, 96, 0.3);
}

.control-btn.active {
  background: linear-gradient(135deg, #6a6a7a, #4a4a5a);
  box-shadow: none;
}

.control-btn.secondary {
  background: rgba(255, 255, 255, 0.08);
  border: 2rpx solid rgba(255, 255, 255, 0.15);
  box-shadow: none;
  flex: 0 0 auto;
  padding: 22rpx 36rpx;
}

.control-btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

/* 纠错摘要 */
.summary-bar {
  background: rgba(233, 69, 96, 0.1);
  border: 2rpx solid rgba(233, 69, 96, 0.2);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 20rpx;
}

.summary-text {
  font-size: 26rpx;
  color: #e0e0e0;
  line-height: 1.6;
}

/* 纠错列表 */
.correction-list {
  max-height: 400rpx;
}

.correction-item {
  background: #16213e;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border-left: 6rpx solid;
}

.correction-item.high {
  border-left-color: #e94560;
}

.correction-item.medium {
  border-left-color: #f5a623;
}

.correction-item.low {
  border-left-color: #4ecdc4;
}

.correction-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.severity-badge {
  border-radius: 8rpx;
  padding: 4rpx 12rpx;
}

.severity-badge.high {
  background: rgba(233, 69, 96, 0.15);
}

.severity-badge.medium {
  background: rgba(245, 166, 35, 0.15);
}

.severity-badge.low {
  background: rgba(78, 205, 196, 0.15);
}

.severity-text {
  font-size: 22rpx;
  font-weight: 600;
}

.severity-badge.high .severity-text {
  color: #e94560;
}

.severity-badge.medium .severity-text {
  color: #f5a623;
}

.severity-badge.low .severity-text {
  color: #4ecdc4;
}

.joint-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
  flex: 1;
}

.deviation-text {
  font-size: 24rpx;
  color: #a0a0b0;
}

.correction-message {
  font-size: 26rpx;
  color: #d0d0d8;
  line-height: 1.5;
  display: block;
  margin-bottom: 12rpx;
}

.angle-bar {
  display: flex;
  gap: 24rpx;
}

.angle-info {
  font-size: 22rpx;
  color: #6a6a7a;
}

.angle-info.target {
  color: #00d2a0;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  gap: 16rpx;
}

.empty-icon {
  font-size: 64rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #a0a0b0;
}
</style>
