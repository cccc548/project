import http.server
import socketserver
import webbrowser
import os

# 设定端口
PORT = 8080

# 更改当前工作目录到脚本所在目录
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# 创建服务器
Handler = http.server.SimpleHTTPRequestHandler
httpd = socketserver.TCPServer(("", PORT), Handler)

print(f"服务器启动在 http://localhost:{PORT}")
print("按 Ctrl+C 停止服务器")

# 自动打开浏览器
webbrowser.open(f'http://localhost:{PORT}')

# 启动服务器
httpd.serve_forever()