<template>
  <view class="container">
    <view class="page-header">
      <text class="page-title">练习记录</text>
      <text class="page-desc">查看你的太极拳练习历史和进步轨迹</text>
    </view>

    <!-- 统计概览 -->
    <view class="stats-card">
      <view class="stat-item">
        <text class="stat-value">{{ totalSessions }}</text>
        <text class="stat-label">练习次数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ avgScore }}</text>
        <text class="stat-label">平均评分</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ totalMinutes }}</text>
        <text class="stat-label">练习分钟</text>
      </view>
    </view>

    <!-- 记录列表 -->
    <view class="record-list" v-if="records.length > 0">
      <view
        class="record-item"
        v-for="(record, index) in records"
        :key="index"
      >
        <view class="record-left">
          <text class="record-date">{{ record.date }}</text>
          <text class="record-detail">
            练习 {{ record.duration }}分钟 · {{ record.moveCount }}个动作
          </text>
        </view>
        <view class="record-right">
          <view class="record-score" :class="{excellent: record.avgScore >= 85, good: record.avgScore >= 70 && record.avgScore < 85, fair: record.avgScore >= 50 && record.avgScore < 70, poor: record.avgScore < 50}">
            <text class="record-score-value">{{ record.avgScore }}</text>
          </view>
          <text class="record-corrections">{{ record.correctionsCount }}处纠正</text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <text class="empty-icon">📝</text>
      <text class="empty-title">暂无练习记录</text>
      <text class="empty-desc">开始练习后，这里会记录你的每次训练</text>
      <view class="empty-btn" @tap="goPractice">
        <text class="empty-btn-text">去练习</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      records: [],
      totalSessions: 0,
      avgScore: 0,
      totalMinutes: 0,
    }
  },
  onShow() {
    this.loadRecords()
  },
  methods: {
    loadRecords() {
      try {
        const saved = uni.getStorageSync('practice_records')
        if (saved) {
          this.records = JSON.parse(saved)
          this.totalSessions = this.records.length
          this.totalMinutes = this.records.reduce((sum, r) => sum + r.duration, 0)
          if (this.records.length > 0) {
            this.avgScore = Math.round(
              this.records.reduce((sum, r) => sum + r.avgScore, 0) / this.records.length
            )
          }
        }
      } catch (e) {
        console.error('加载记录失败:', e)
      }
    },
    getScoreClass(score) {
      if (score >= 85) return 'excellent'
      if (score >= 70) return 'good'
      if (score >= 50) return 'fair'
      return 'poor'
    },
    goPractice() {
      uni.navigateTo({ url: '/pages/practice/practice' })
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

.page-header {
  margin-bottom: 30rpx;
}

.page-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  display: block;
  margin-bottom: 8rpx;
}

.page-desc {
  font-size: 26rpx;
  color: #a0a0b0;
}

/* 统计卡片 */
.stats-card {
  display: flex;
  align-items: center;
  background: #16213e;
  border-radius: 24rpx;
  padding: 36rpx 20rpx;
  margin-bottom: 30rpx;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 44rpx;
  font-weight: 700;
  color: #ffffff;
  display: block;
}

.stat-label {
  font-size: 24rpx;
  color: #a0a0b0;
  margin-top: 8rpx;
  display: block;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.1);
}

/* 记录列表 */
.record-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #16213e;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 16rpx;
}

.record-date {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  display: block;
  margin-bottom: 8rpx;
}

.record-detail {
  font-size: 24rpx;
  color: #a0a0b0;
}

.record-right {
  text-align: right;
}

.record-score {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  margin-bottom: 8rpx;
}

.record-score.excellent {
  background: rgba(0, 210, 160, 0.15);
  border: 2rpx solid rgba(0, 210, 160, 0.4);
}

.record-score.good {
  background: rgba(78, 205, 196, 0.15);
  border: 2rpx solid rgba(78, 205, 196, 0.4);
}

.record-score.fair {
  background: rgba(245, 166, 35, 0.15);
  border: 2rpx solid rgba(245, 166, 35, 0.4);
}

.record-score.poor {
  background: rgba(233, 69, 96, 0.15);
  border: 2rpx solid rgba(233, 69, 96, 0.4);
}

.record-score-value {
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
}

.record-corrections {
  font-size: 22rpx;
  color: #6a6a7a;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
  gap: 16rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 16rpx;
}

.empty-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

.empty-desc {
  font-size: 26rpx;
  color: #a0a0b0;
  margin-bottom: 30rpx;
}

.empty-btn {
  background: linear-gradient(135deg, #e94560, #c23152);
  border-radius: 50rpx;
  padding: 20rpx 60rpx;
}

.empty-btn-text {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 600;
}
</style>
