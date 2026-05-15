<script>
export default {
  onLaunch() {
    console.log('太极拳AI纠错系统启动')
  },
  onShow() {},
  onHide() {},
}
</script>

<style lang="scss">
page {
  background-color: #0f0f23;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 全局基础样式 */
.container {
  padding: 30rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

/* 卡片样式 */
.card {
  background: #16213e;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
}

/* 按钮样式 */
.btn-primary {
  background: linear-gradient(135deg, #e94560, #c23152);
  color: #ffffff;
  border: none;
  border-radius: 50rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(233, 69, 96, 0.3);
}

.btn-primary:active {
  opacity: 0.85;
  transform: scale(0.98);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  border: 2rpx solid rgba(255, 255, 255, 0.15);
  border-radius: 50rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  text-align: center;
}
</style>
