<template>
  <view class="container">
    <view class="page-header">
      <text class="page-title">动作指南</text>
      <text class="page-desc">简化24式太极拳标准动作要领</text>
    </view>

    <!-- 动作详情列表 -->
    <view class="guide-list">
      <view
        class="guide-item"
        v-for="(move, index) in moves"
        :key="move.key"
        @tap="toggleExpand(index)"
      >
        <view class="guide-header">
          <view class="guide-index">{{ index + 1 }}</view>
          <text class="guide-name">{{ move.name }}</text>
          <text class="guide-expand">{{ expandedIndex === index ? '−' : '+' }}</text>
        </view>

        <!-- 展开的要领说明 -->
        <view class="guide-content" v-if="expandedIndex === index">
          <text class="guide-tips">{{ move.tips }}</text>

          <!-- 关键角度参考 -->
          <view class="angle-refs" v-if="move.keyAngles">
            <text class="angle-title">关键角度参考：</text>
            <view
              class="angle-ref-item"
              v-for="(angle, aIdx) in move.keyAngles"
              :key="aIdx"
            >
              <text class="angle-joint">{{ angle.joint }}</text>
              <text class="angle-value">{{ angle.value }}° ± {{ angle.tolerance }}°</text>
            </view>
          </view>

          <view class="guide-action" @tap.stop="startPractice(move)">
            <text class="guide-action-text">开始练习此招式</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      expandedIndex: -1,
      moves: [
        {
          key: 'qishi', name: '起势',
          tips: '两脚开立与肩同宽，两臂缓缓前举至肩高，掌心向下，再按掌下落于腹前。要求：身体自然直立，头颈端正，下颌内收，含胸拔背。',
          keyAngles: [
            { joint: '肩关节', value: 20, tolerance: 15 },
            { joint: '肘关节', value: 165, tolerance: 15 },
            { joint: '膝关节', value: 170, tolerance: 10 },
          ],
        },
        {
          key: 'yemafenzong', name: '野马分鬃',
          tips: '弓步前推，一手前伸至肩高，另一手按于髋旁。要求：前腿弓步膝盖不超过脚尖，后腿蹬直，上身正直。',
          keyAngles: [
            { joint: '前膝', value: 120, tolerance: 15 },
            { joint: '后膝', value: 160, tolerance: 15 },
            { joint: '前臂肩角', value: 85, tolerance: 20 },
          ],
        },
        {
          key: 'baihe_liangchi', name: '白鹤亮翅',
          tips: '右手上举至额前上方，左手下按于左胯旁。左脚前点，重心在右腿。要求：沉肩坠肘，上体正直。',
          keyAngles: [
            { joint: '右肩', value: 150, tolerance: 20 },
            { joint: '左肩', value: 30, tolerance: 15 },
            { joint: '膝关节', value: 170, tolerance: 10 },
          ],
        },
        {
          key: 'louxiaobu', name: '搂膝拗步',
          tips: '弓步搂膝推掌，一手搂过膝前按于胯旁，另一手向前推出。要求：弓步稳定，推掌力达掌根。',
          keyAngles: [
            { joint: '前膝', value: 125, tolerance: 15 },
            { joint: '推掌肘角', value: 130, tolerance: 20 },
          ],
        },
        {
          key: 'shouhuipipa', name: '手挥琵琶',
          tips: '两手合于胸前，如抱琵琶状。左脚前点，右腿微曲承重。要求：两臂保持弧形，松肩沉肘。',
          keyAngles: [
            { joint: '肩关节', value: 65, tolerance: 20 },
            { joint: '肘关节', value: 105, tolerance: 20 },
          ],
        },
        {
          key: 'daojuangong', name: '倒卷肱',
          tips: '后退步同时一手后撤收至腰间再向前推出，另一手回收。要求：退步方向斜后方，上体保持正直。',
          keyAngles: [
            { joint: '推掌肩角', value: 90, tolerance: 20 },
            { joint: '收臂肘角', value: 90, tolerance: 20 },
          ],
        },
        {
          key: 'zuolan_quewei', name: '左揽雀尾',
          tips: '包含掤、捋、挤、按四法。弓步前推，手法转换圆活。要求：弓步规范，力从腰发。',
          keyAngles: [
            { joint: '前膝', value: 120, tolerance: 15 },
            { joint: '肩关节', value: 75, tolerance: 20 },
          ],
        },
        {
          key: 'youlan_quewei', name: '右揽雀尾',
          tips: '与左揽雀尾方向相反。掤捋挤按四法完整连贯。要求：虚实转换分明，意气相连。',
          keyAngles: [
            { joint: '前膝', value: 120, tolerance: 15 },
            { joint: '肩关节', value: 75, tolerance: 20 },
          ],
        },
        {
          key: 'danbian', name: '单鞭',
          tips: '左弓步，右手勾手，左手侧掌推出。要求：勾手五指下垂，身体面向侧前方。',
          keyAngles: [
            { joint: '前膝', value: 120, tolerance: 15 },
            { joint: '双肩展开', value: 90, tolerance: 20 },
          ],
        },
        {
          key: 'yunshou', name: '云手',
          tips: '两手在体前交替划弧如云行，配合侧行步。要求：以腰带手，步法轻灵，两手如抱球。',
          keyAngles: [
            { joint: '肩关节', value: 70, tolerance: 25 },
            { joint: '膝关节', value: 140, tolerance: 15 },
          ],
        },
        {
          key: 'gaotanma', name: '高探马',
          tips: '右手前探至面前，左手收于腹前。右脚虚点地。要求：探掌掌心向下，沉肩含胸。',
          keyAngles: [
            { joint: '右肩', value: 80, tolerance: 20 },
            { joint: '右肘', value: 140, tolerance: 20 },
          ],
        },
        {
          key: 'youdeng_jiao', name: '右蹬脚',
          tips: '两手分掌，右脚向右前方蹬出。要求：支撑腿微曲稳定，蹬脚力达脚跟。',
          keyAngles: [
            { joint: '蹬脚髋角', value: 120, tolerance: 20 },
            { joint: '双臂展开', value: 80, tolerance: 20 },
          ],
        },
        {
          key: 'shuangfeng_guaner', name: '双峰贯耳',
          tips: '弓步前进，两拳从两侧向前上方贯击。要求：两拳眼斜向下，松肩沉肘。',
          keyAngles: [
            { joint: '肩关节', value: 70, tolerance: 20 },
            { joint: '肘关节', value: 80, tolerance: 20 },
          ],
        },
        {
          key: 'shizishou', name: '十字手',
          tips: '两手在胸前交叉成十字。两脚开立与肩同宽。要求：沉肩垂肘，含胸松腰。',
          keyAngles: [
            { joint: '肩关节', value: 55, tolerance: 20 },
            { joint: '肘关节', value: 130, tolerance: 20 },
          ],
        },
        {
          key: 'shoushi', name: '收势',
          tips: '两臂下落，两脚并拢还原。要求：气沉丹田，全身放松，呼吸自然。',
          keyAngles: [
            { joint: '肩关节', value: 15, tolerance: 10 },
            { joint: '全身直立', value: 175, tolerance: 10 },
          ],
        },
      ],
    }
  },
  methods: {
    toggleExpand(index) {
      this.expandedIndex = this.expandedIndex === index ? -1 : index
    },
    startPractice(move) {
      uni.navigateTo({
        url: `/pages/practice/practice?moveKey=${move.key}&moveName=${encodeURIComponent(move.name)}`,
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

/* 指南列表 */
.guide-item {
  background: #16213e;
  border-radius: 20rpx;
  margin-bottom: 16rpx;
  overflow: hidden;
}

.guide-header {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
}

.guide-index {
  width: 48rpx;
  height: 48rpx;
  background: rgba(233, 69, 96, 0.12);
  color: #e94560;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 600;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.guide-name {
  flex: 1;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

.guide-expand {
  font-size: 36rpx;
  color: #a0a0b0;
  width: 48rpx;
  text-align: center;
}

/* 展开内容 */
.guide-content {
  padding: 0 24rpx 24rpx;
  border-top: 2rpx solid rgba(255, 255, 255, 0.05);
}

.guide-tips {
  font-size: 26rpx;
  color: #c0c0cc;
  line-height: 1.7;
  display: block;
  padding: 20rpx 0;
}

.angle-refs {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.angle-title {
  font-size: 24rpx;
  color: #a0a0b0;
  display: block;
  margin-bottom: 12rpx;
}

.angle-ref-item {
  display: flex;
  justify-content: space-between;
  padding: 8rpx 0;
}

.angle-joint {
  font-size: 24rpx;
  color: #d0d0d8;
}

.angle-value {
  font-size: 24rpx;
  color: #00d2a0;
}

.guide-action {
  background: linear-gradient(135deg, #e94560, #c23152);
  border-radius: 40rpx;
  padding: 18rpx;
  text-align: center;
  margin-top: 16rpx;
}

.guide-action-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
}
</style>
