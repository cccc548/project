// 页面加载完成后执行
window.onload = function() {
    // 初始化服务器状态
    updateServerStatus('online');
};

// 开始练习
function startPractice() {
    alert('开始练习功能将打开摄像头，AI实时纠正你的太极拳动作');
    // 这里可以添加打开摄像头的代码
}

// 选择招式
function goSelectMove() {
    alert('选择招式功能将显示24式太极拳的招式列表');
    // 这里可以添加显示招式列表的代码
}

// 动作指南
function goGuide() {
    alert('动作指南功能将显示标准示范');
    // 这里可以添加显示动作指南的代码
}

// 更新服务器状态
function updateServerStatus(status) {
    const statusDot = document.getElementById('serverStatusDot');
    const statusText = document.getElementById('serverStatusText');
    const statusHint = document.getElementById('statusHint');
    
    // 移除所有状态类
    statusDot.classList.remove('online', 'checking', 'offline');
    
    // 添加当前状态类
    statusDot.classList.add(status);
    
    // 更新状态文本
    switch(status) {
        case 'online':
            statusText.textContent = 'AI服务已连接';
            statusHint.style.display = 'none';
            break;
        case 'checking':
            statusText.textContent = '正在连接...';
            statusHint.style.display = 'none';
            break;
        case 'offline':
            statusText.textContent = 'AI服务未连接';
            statusHint.style.display = 'block';
            break;
    }
}

// 模拟服务器状态检查
setInterval(function() {
    // 随机模拟服务器状态变化（仅用于演示）
    const statuses = ['online', 'checking', 'offline'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    // 每30秒随机更新一次状态
    if (Math.random() > 0.95) {
        updateServerStatus(randomStatus);
    }
}, 30000);