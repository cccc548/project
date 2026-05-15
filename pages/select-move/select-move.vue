<template>
  <view class="container">
    <view class="section-title">选择练习招式</view>
    <text class="section-desc">选择一个太极拳招式，AI将实时纠正你的动作</text>

    <!-- 动作列表 -->
    <view class="move-list">
      <view
        class="move-item"
        v-for="(move, index) in moveList"
        :key="move.key"
        @tap="selectMove(move)"
      >
        <view class="move-index">{{ index + 1 }}</view>
        <view class="move-info">
          <text class="move-name">{{ move.name }}</text>
          <text class="move-key">{{ move.key }}</text>
        </view>
        <view class="move-arrow">›</view>
      </view>
    </view>

    <!-- 自动识别模式 -->
    <view class="auto-card" @tap="startAutoMode">
      <view class="auto-content">
        <text class="auto-icon">🤖</text>
        <view class="auto-info">
          <text class="auto-title">自动识别模式</text>
          <text class="auto-desc">AI自动识别你打的招式并纠错</text>
        </view>
      </view>
      <view class="move-arrow">›</view>
    </view>
  </view>
</template>

<script>
import { getMoves } from '../../utils/api.js'

export default {
  data() {
    return {
      moveList: [],
    }
  },
  onLoad() {
    this.loadMoves()
  },
  methods: {
    async loadMoves() {
      try {
        const res = await getMoves()
        this.moveList = res.moves || []
      } catch (e) {
        // 离线时使用本地数据
        this.moveList = [
          { key: 'qishi', name: '起势' },
          { key: 'yemafenzong', name: '野马分鬃' },
          { key: 'baihe_liangchi', name: '白鹤亮翅' },
          { key: 'louxiaobu', name: '搂膝拗步' },
          { key: 'shouhuipipa', name: '手挥琵琶' },
          { key: 'daojuangong', name: '倒卷肱' },
          { key: 'zuolan_quewei', name: '左揽雀尾' },
          { key: 'youlan_quewei', name: '右揽雀尾' },
          { key: 'danbian', name: '单鞭' },
          { key: 'yunshou', name: '云手' },
          { key: 'gaotanma', name: '高探马' },
          { key: 'youdeng_jiao', name: '右蹬脚' },
          { key: 'shuangfeng_guaner', name: '双峰贯耳' },
          { key: 'shizishou', name: '十字手' },
          { key: 'shoushi', name: '收势' },
        ]
      }
    },
    selectMove(move) {
      uni.navigateTo({
        url: `/pages/practice/practice?moveKey=${move.key}&moveName=${encodeURIComponent(move.name)}`,
      })
    },
    startAutoMode() {
      uni.navigateTo({
        url: '/pages/practice/practice?mode=auto',
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.container {
  padding: 30rpx;
  min-height: 100vh;
  background: #0f0f23;
}

.section-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 12rpx;
}

.section-desc {
  font-size: 26rpx;
  color: #a0a0b0;
  display: block;
  margin-bottom: 30rpx;
}

.move-list {
  margin-bottom: 30rpx;
}

.move-item {
  display: flex;
  align-items: center;
  background: #16213e;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
}

.move-index {
  width: 52rpx;
  height: 52rpx;
  background: rgba(233, 69, 96, 0.12);
  color: #e94560;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  font-weight: 600;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.move-info {
  flex: 1;
}

.move-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  display: block;
}

.move-key {
  font-size: 22rpx;
  color: #6a6a7a;
  display: block;
  margin-top: 4rpx;
}

.move-arrow {
  font-size: 36rpx;
  color: #6a6a7a;
  margin-left: 16rpx;
}

/* 自动模式 */
.auto-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #16213e, #1a2a4e);
  border: 2rpx solid rgba(233, 69, 96, 0.25);
  border-radius: 20rpx;
  padding: 30rpx 24rpx;
}

.auto-content {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.auto-icon {
  font-size: 48rpx;
}

.auto-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  display: block;
}

.auto-desc {
  font-size: 24rpx;
  color: #a0a0b0;
  display: block;
  margin-top: 4rpx;
}
</style>
