<template>
  <view class="container">
    <!-- 顶部欢迎区域 -->
    <view class="header">
      <view class="logo-area">
        <text class="logo-icon">🥋</text>
        <text class="app-title">太极拳AI纠错</text>
      </view>
      <text class="app-subtitle">实时动作识别 · 智能纠错指导</text>
    </view>

    <!-- 功能入口 -->
    <view class="action-cards">
      <!-- 快速开始 -->
      <view class="main-card" @tap="startPractice">
        <view class="main-card-content">
          <view class="main-card-left">
            <text class="main-card-title">开始练习</text>
            <text class="main-card-desc">打开摄像头，AI实时纠正你的太极拳动作</text>
            <view class="start-btn">
              <text class="start-btn-text">立即开始</text>
            </view>
          </view>
          <text class="main-card-icon">🎯</text>
        </view>
      </view>

      <!-- 选择动作练习 -->
      <view class="sub-cards">
        <view class="sub-card" @tap="goSelectMove">
          <text class="sub-card-icon">📋</text>
          <text class="sub-card-title">选择招式</text>
          <text class="sub-card-desc">24式太极拳</text>
        </view>
        <view class="sub-card" @tap="goGuide">
          <text class="sub-card-icon">📖</text>
          <text class="sub-card-title">动作指南</text>
          <text class="sub-card-desc">标准示范</text>
        </view>
      </view>
    </view>

    <!-- 服务器状态 -->
    <view class="status-card">
      <view class="status-row">
        <view class="status-dot" :class="serverStatus"></view>
        <text class="status-text">
          {{ serverStatus === 'online' ? 'AI服务已连接' :
             serverStatus === 'checking' ? '正在连接...' : 'AI服务未连接' }}
        </text>
      </view>
      <text class="status-hint" v-if="serverStatus === 'offline'">
        请确保后端服务已启动
      </text>
    </view>

    <!-- 使用说明 -->
    <view class="tips-card">
      <text class="tips-title">使用提示</text>
      <view class="tip-item">
        <text class="tip-num">1</text>
        <text class="tip-text">确保全身在摄像头画面中</text>
      </view>
      <view class="tip-item">
        <text class="tip-num">2</text>
        <text class="tip-text">选择要练习的太极拳招式</text>
      </view>
      <view class="tip-item">
        <text class="tip-num">3</text>
        <text class="tip-text">按照AI提示调整动作</text>
      </view>
      <view class="tip-item">
        <text class="tip-num">4</text>
        <text class="tip-text">练习结束查看评分报告</text>
      </view>
    </view>
  </view>
</template>

<script>
import { healthCheck } from '../../utils/api.js'

export default {
  data() {
    return {
      serverStatus: 'checking',
    }
  },
  onLoad() {},
  onShow() {
    this.checkServer()
  },
  methods: {
    async checkServer() {
      this.serverStatus = 'checking'
      try {
        await healthCheck()
        this.serverStatus = 'online'
      } catch (e) {
        this.serverStatus = 'offline'
      }
    },
    startPractice() {
      if (this.serverStatus !== 'online') {
        uni.showToast({ title: '请先连接AI服务', icon: 'none' })
        return
      }
      uni.navigateTo({ url: '/pages/practice/practice' })
    },
    goSelectMove() {
      uni.navigateTo({ url: '/pages/select-move/select-move' })
    },
    goGuide() {
      uni.switchTab({ url: '/pages/guide/guide' })
    },
  },
}
</script>

<style lang="scss" scoped>
.container {
  padding: 40rpx 30rpx;
  min-height: 100vh;
  background: linear-gradient(180deg, #0f0f23 0%, #1a1a2e 100%);
}

.header {
  text-align: center;
  padding: 40rpx 0 60rpx;
}

.logo-area {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.logo-icon {
  font-size: 64rpx;
}

.app-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #ffffff;
}

.app-subtitle {
  font-size: 28rpx;
  color: #a0a0b0;
}

/* 功能卡片 */
.main-card {
  background: linear-gradient(135deg, #16213e 0%, #1a1a3e 100%);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 24rpx;
  border: 2rpx solid rgba(233, 69, 96, 0.2);
}

.main-card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.main-card-left {
  flex: 1;
}

.main-card-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  display: block;
  margin-bottom: 12rpx;
}

.main-card-desc {
  font-size: 26rpx;
  color: #a0a0b0;
  display: block;
  margin-bottom: 30rpx;
}

.main-card-icon {
  font-size: 80rpx;
  margin-left: 20rpx;
}

.start-btn {
  display: inline-block;
  background: linear-gradient(135deg, #e94560, #c23152);
  border-radius: 50rpx;
  padding: 16rpx 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(233, 69, 96, 0.3);
}

.start-btn-text {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 600;
}

.sub-cards {
  display: flex;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.sub-card {
  flex: 1;
  background: #16213e;
  border-radius: 24rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.sub-card-icon {
  font-size: 48rpx;
}

.sub-card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

.sub-card-desc {
  font-size: 24rpx;
  color: #a0a0b0;
}

/* 状态卡片 */
.status-card {
  background: #16213e;
  border-radius: 20rpx;
  padding: 24rpx 30rpx;
  margin-bottom: 24rpx;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.status-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}

.status-dot.online {
  background: #00d2a0;
  box-shadow: 0 0 12rpx rgba(0, 210, 160, 0.5);
}

.status-dot.checking {
  background: #f5a623;
  animation: blink 1s infinite;
}

.status-dot.offline {
  background: #e94560;
}

@keyframes blink {
  50% { opacity: 0.3; }
}

.status-text {
  font-size: 28rpx;
  color: #ffffff;
}

.status-hint {
  font-size: 24rpx;
  color: #e94560;
  margin-top: 8rpx;
  padding-left: 32rpx;
}

/* 提示卡片 */
.tips-card {
  background: #16213e;
  border-radius: 24rpx;
  padding: 30rpx;
}

.tips-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 20rpx;
  display: block;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 0;
}

.tip-num {
  width: 40rpx;
  height: 40rpx;
  background: rgba(233, 69, 96, 0.15);
  color: #e94560;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.tip-text {
  font-size: 26rpx;
  color: #a0a0b0;
}
</style>
