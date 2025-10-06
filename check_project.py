#!/usr/bin/env python3
"""
项目完整性检查脚本
验证趣味互动工具合集的所有文件是否正确创建
"""

import os
from pathlib import Path

def check_file_exists(file_path, description=""):
    """检查文件是否存在"""
    exists = Path(file_path).exists()
    status = "[OK]" if exists else "[ERROR]"
    size = ""
    if exists:
        try:
            file_size = Path(file_path).stat().st_size
            if file_size > 1024:
                size = f"({file_size//1024}KB)"
            else:
                size = f"({file_size}B)"
        except:
            size = ""
    
    print(f"{status} {file_path} {size} {description}")
    return exists

def main():
    """主检查函数"""
    print("项目完整性检查")
    print("=" * 50)
    
    # 检查核心文件
    print("\n核心文件:")
    core_files = [
        ("index.html", "主页面文件"),
        ("README.md", "项目说明文档"),
        ("start_server.py", "服务器启动脚本"),
        ("generate_images.py", "图片生成脚本")
    ]
    
    core_ok = True
    for file_path, desc in core_files:
        if not check_file_exists(file_path, desc):
            core_ok = False
    
    # 检查CSS文件
    print("\nCSS样式文件:")
    css_files = [
        ("css/main.css", "主样式文件"),
        ("css/components.css", "组件样式"),
        ("css/animations.css", "动画效果"),
        ("css/games.css", "游戏样式"),
        ("css/tools.css", "工具样式")
    ]
    
    css_ok = True
    for file_path, desc in css_files:
        if not check_file_exists(file_path, desc):
            css_ok = False
    
    # 检查JavaScript文件
    print("\nJavaScript功能文件:")
    js_files = [
        ("js/main.js", "主功能模块"),
        ("js/navigation.js", "导航功能"),
        ("js/particles.js", "粒子效果"),
        ("js/color-tools.js", "颜色工具"),
        ("js/drawing-tool.js", "绘画工具"),
        ("js/games.js", "游戏功能"),
        ("js/generators.js", "生成器功能"),
        ("js/calculator.js", "计算器功能"),
        ("js/sound-effects.js", "音效系统"),
        ("js/theme.js", "主题管理")
    ]
    
    js_ok = True
    for file_path, desc in js_files:
        if not check_file_exists(file_path, desc):
            js_ok = False
    
    # 检查图片资源
    print("\n图片资源文件:")
    image_files = [
        ("images/logo.png", "网站Logo"),
        ("images/favicon.ico", "网站图标"),
        ("images/favicon-16.png", "16x16图标"),
        ("images/favicon-32.png", "32x32图标"),
        ("images/favicon-48.png", "48x48图标")
    ]
    
    # 检查生成的图标
    icon_patterns = [
        "icon-color-palette.png",
        "icon-brush.png", 
        "icon-game-controller.png",
        "icon-dice.png",
        "icon-calculator.png",
        "icon-settings.png",
        "icon-home.png",
        "icon-star.png"
    ]
    
    for pattern in icon_patterns:
        image_files.append((f"images/{pattern}", f"工具图标: {pattern}"))
    
    # 检查背景图案
    bg_patterns = [
        "bg-geometric.png",
        "bg-dots.png",
        "bg-waves.png", 
        "bg-grid.png",
        "bg-hexagon.png"
    ]
    
    for pattern in bg_patterns:
        image_files.append((f"images/{pattern}", f"背景图案: {pattern}"))
    
    images_ok = True
    for file_path, desc in image_files:
        if not check_file_exists(file_path, desc):
            images_ok = False
    
    # 总结检查结果
    print("\n" + "=" * 50)
    print("检查结果总结:")
    
    results = [
        ("核心文件", core_ok),
        ("CSS样式", css_ok), 
        ("JavaScript功能", js_ok),
        ("图片资源", images_ok)
    ]
    
    all_ok = True
    for category, status in results:
        icon = "[OK]" if status else "[ERROR]"
        print(f"{icon} {category}: {'正常' if status else '有问题'}")
        if not status:
            all_ok = False
    
    print("\n" + "=" * 50)
    if all_ok:
        print("项目检查完成！所有文件都已正确创建。")
        print("\n启动方法:")
        print("1. 运行: python start_server.py")
        print("2. 在浏览器中访问: http://localhost:8000")
        print("\n提示:")
        print("- 如果需要重新生成图片，运行: python generate_images.py")
        print("- 使用不同端口: python start_server.py -p 3000")
        print("- 查看帮助: python start_server.py --help")
    else:
        print("项目检查发现问题！请检查缺失的文件。")
        print("\n解决方案:")
        print("1. 重新运行生成脚本")
        print("2. 检查文件路径是否正确")
        print("3. 确保有足够的磁盘空间")
    
    print("\n" + "=" * 50)

if __name__ == "__main__":
    main()
