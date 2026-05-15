/**
 * HTTP API请求封装
 */
import config from './config.js'

/**
 * 通用请求方法
 */
function request(url, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${config.baseUrl}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          reject(new Error(`请求失败: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}

/**
 * 获取动作列表
 */
export function getMoves() {
  return request('/api/moves')
}

/**
 * 获取动作详情
 */
export function getMoveDetail(moveKey) {
  return request(`/api/moves/${moveKey}`)
}

/**
 * 单帧分析（HTTP方式，非实时）
 */
export function analyzeImage(imageBase64, moveKey = null) {
  return request('/api/analyze', 'POST', {
    image: imageBase64,
    move_key: moveKey,
  })
}

/**
 * 健康检查
 */
export function healthCheck() {
  return request('/')
}

export default {
  getMoves,
  getMoveDetail,
  analyzeImage,
  healthCheck,
}
