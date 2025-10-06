#!/usr/bin/env python3
"""
简单的HTTP服务器启动脚本
用于在本地运行趣味互动工具合集网站
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

# 配置
PORT = 8000
HOST = 'localhost'

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """自定义HTTP请求处理器"""
    
    def end_headers(self):
        # 添加CORS头以支持本地开发
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        
        # 设置缓存策略
        if self.path.endswith(('.css', '.js')):
            self.send_header('Cache-Control', 'no-cache')
        elif self.path.endswith(('.png', '.jpg', '.jpeg', '.gif', '.ico')):
            self.send_header('Cache-Control', 'public, max-age=3600')
        
        super().end_headers()
    
    def do_GET(self):
        # 处理根路径，返回index.html
        if self.path == '/':
            self.path = '/index.html'
        
        return super().do_GET()
    
    def log_message(self, format, *args):
        # 自定义日志格式
        print(f"[{self.date_time_string()}] {format % args}")

def check_files():
    """检查必要文件是否存在"""
    required_files = [
        'index.html',
        'css/main.css',
        'js/main.js',
        'images/logo.png'
    ]
    
    missing_files = []
    for file_path in required_files:
        if not Path(file_path).exists():
            missing_files.append(file_path)
    
    if missing_files:
        print("❌ 缺少以下必要文件:")
        for file in missing_files:
            print(f"   - {file}")
        return False
    
    return True

def get_project_info():
    """获取项目信息"""
    info = {
        'name': '趣味互动工具合集',
        'version': '1.0.0',
        'description': '一个好玩有趣的前端工具网站',
        'features': [
            '🎨 颜色工具 - 随机颜色生成器、调色板制作器',
            '✏️ 绘画工具 - 在线绘画功能',
            '🎮 小游戏 - 记忆游戏、反应测试、点击游戏',
            '🎲 随机生成器 - 名字、引言、密码生成器',
            '🧮 趣味计算器 - 多功能计算工具'
        ]
    }
    return info

def print_welcome():
    """打印欢迎信息"""
    info = get_project_info()
    
    print("=" * 60)
    print(f"🚀 {info['name']} v{info['version']}")
    print("=" * 60)
    print(f"📝 {info['description']}")
    print("\n✨ 主要功能:")
    for feature in info['features']:
        print(f"   {feature}")
    print()

def start_server():
    """启动HTTP服务器"""
    try:
        # 检查必要文件
        if not check_files():
            print("\n❌ 启动失败：缺少必要文件")
            return
        
        # 打印欢迎信息
        print_welcome()
        
        # 创建服务器
        with socketserver.TCPServer((HOST, PORT), CustomHTTPRequestHandler) as httpd:
            server_url = f"http://{HOST}:{PORT}"
            
            print(f"🌐 服务器启动成功！")
            print(f"📍 访问地址: {server_url}")
            print(f"📂 服务目录: {os.getcwd()}")
            print(f"🔧 端口: {PORT}")
            print("\n💡 提示:")
            print("   - 按 Ctrl+C 停止服务器")
            print("   - 修改文件后刷新浏览器即可看到更改")
            print("   - 打开浏览器开发者工具查看控制台信息")
            print()
            
            # 自动打开浏览器
            try:
                print("🔄 正在打开浏览器...")
                webbrowser.open(server_url)
            except Exception as e:
                print(f"⚠️ 无法自动打开浏览器: {e}")
                print(f"   请手动访问: {server_url}")
            
            print(f"🎉 服务器运行中... 访问 {server_url} 开始体验！")
            print("=" * 60)
            
            # 启动服务器
            httpd.serve_forever()
            
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ 端口 {PORT} 已被占用")
            print("💡 解决方案:")
            print(f"   1. 更改端口号 (修改此脚本中的 PORT = {PORT})")
            print("   2. 或者停止占用该端口的程序")
        else:
            print(f"❌ 服务器启动失败: {e}")
    except KeyboardInterrupt:
        print("\n\n👋 服务器已停止")
        print("感谢使用趣味互动工具合集！")
    except Exception as e:
        print(f"❌ 发生未知错误: {e}")

def show_help():
    """显示帮助信息"""
    print("趣味互动工具合集 - 本地服务器")
    print("\n用法:")
    print("  python start_server.py [选项]")
    print("\n选项:")
    print("  -h, --help     显示此帮助信息")
    print("  -p, --port     指定端口号 (默认: 8000)")
    print("  --no-browser   不自动打开浏览器")
    print("\n示例:")
    print("  python start_server.py")
    print("  python start_server.py -p 3000")
    print("  python start_server.py --no-browser")

def main():
    """主函数"""
    global PORT
    
    # 解析命令行参数
    args = sys.argv[1:]
    auto_open_browser = True
    
    i = 0
    while i < len(args):
        arg = args[i]
        if arg in ['-h', '--help']:
            show_help()
            return
        elif arg in ['-p', '--port']:
            if i + 1 < len(args):
                try:
                    PORT = int(args[i + 1])
                    i += 1
                except ValueError:
                    print("❌ 端口号必须是数字")
                    return
            else:
                print("❌ -p/--port 选项需要指定端口号")
                return
        elif arg == '--no-browser':
            auto_open_browser = False
        else:
            print(f"❌ 未知选项: {arg}")
            show_help()
            return
        i += 1
    
    # 验证端口号
    if not (1 <= PORT <= 65535):
        print("❌ 端口号必须在 1-65535 范围内")
        return
    
    # 如果指定不自动打开浏览器，修改webbrowser行为
    if not auto_open_browser:
        def mock_open(url):
            print(f"📍 请手动打开浏览器访问: {url}")
        webbrowser.open = mock_open
    
    # 启动服务器
    start_server()

if __name__ == "__main__":
    main()
