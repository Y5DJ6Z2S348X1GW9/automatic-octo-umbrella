#!/usr/bin/env python3
"""
图片资源生成器 - 为趣味互动工具合集网站生成所需的图标和背景图片
使用PIL(Pillow)库生成各种美观的图片资源
"""

import os
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import colorsys
import random

class ImageGenerator:
    def __init__(self, output_dir='images'):
        """初始化图片生成器"""
        self.output_dir = output_dir
        self.create_output_dir()
        
        # 定义颜色主题
        self.colors = {
            'primary': (102, 126, 234),      # #667eea
            'secondary': (118, 75, 162),     # #764ba2
            'accent': (240, 147, 251),       # #f093fb
            'success': (78, 205, 196),       # #4ecdc4
            'warning': (255, 224, 102),      # #ffe066
            'error': (255, 107, 107),        # #ff6b6b
            'dark': (26, 26, 46),            # #1a1a2e
            'light': (248, 250, 252),        # #f8fafc
            'white': (255, 255, 255),
            'black': (0, 0, 0)
        }
        
        print(f"图片生成器初始化完成，输出目录: {self.output_dir}")
    
    def create_output_dir(self):
        """创建输出目录"""
        if not os.path.exists(self.output_dir):
            os.makedirs(self.output_dir)
            print(f"创建输出目录: {self.output_dir}")
    
    def generate_logo(self, size=128):
        """生成网站Logo"""
        print("生成网站Logo...")
        
        # 创建画布
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制渐变背景圆形
        center = size // 2
        radius = size // 2 - 4
        
        # 创建渐变效果
        for i in range(radius):
            alpha = int(255 * (1 - i / radius))
            color1 = self.colors['primary']
            color2 = self.colors['accent']
            
            # 混合颜色
            ratio = i / radius
            r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
            g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
            b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
            
            draw.ellipse([center - i, center - i, center + i, center + i], 
                        fill=(r, g, b, alpha))
        
        # 在中心绘制图标 - 工具箱形状
        tool_size = size // 3
        left = center - tool_size // 2
        top = center - tool_size // 2
        right = center + tool_size // 2
        bottom = center + tool_size // 2
        
        # 绘制工具箱主体
        draw.rectangle([left, top + tool_size//4, right, bottom], 
                      fill=self.colors['white'], outline=self.colors['dark'], width=2)
        
        # 绘制工具箱手柄
        handle_width = tool_size // 3
        handle_left = center - handle_width // 2
        handle_right = center + handle_width // 2
        draw.rectangle([handle_left, top, handle_right, top + tool_size//3], 
                      fill=self.colors['white'], outline=self.colors['dark'], width=2)
        
        # 绘制工具图标
        tool_y = top + tool_size // 2
        
        # 画笔
        draw.line([left + 4, tool_y, left + 8, tool_y - 4], fill=self.colors['error'], width=2)
        
        # 扳手
        draw.line([center - 2, tool_y - 2, center + 2, tool_y + 2], fill=self.colors['success'], width=2)
        
        # 螺丝刀
        draw.line([right - 8, tool_y, right - 4, tool_y], fill=self.colors['warning'], width=2)
        
        # 保存图片
        img.save(os.path.join(self.output_dir, 'logo.png'))
        print("Logo生成完成: logo.png")
        
        return img
    
    def generate_favicon(self, size=32):
        """生成网站Favicon"""
        print("生成Favicon...")
        
        # 基于Logo创建简化版本
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制简化的工具箱图标
        center = size // 2
        tool_size = size - 6
        left = 3
        top = 3
        right = size - 3
        bottom = size - 3
        
        # 背景圆形
        draw.ellipse([0, 0, size, size], fill=self.colors['primary'])
        
        # 工具箱
        draw.rectangle([left, top + tool_size//3, right, bottom], 
                      fill=self.colors['white'], width=1)
        
        # 手柄
        handle_left = center - 3
        handle_right = center + 3
        draw.rectangle([handle_left, top, handle_right, top + tool_size//3], 
                      fill=self.colors['white'], width=1)
        
        # 保存多种尺寸的favicon
        for favicon_size in [16, 32, 48]:
            favicon = img.resize((favicon_size, favicon_size), Image.Resampling.LANCZOS)
            favicon.save(os.path.join(self.output_dir, f'favicon-{favicon_size}.png'))
        
        # 保存ICO格式
        img.save(os.path.join(self.output_dir, 'favicon.ico'), format='ICO', sizes=[(16,16), (32,32), (48,48)])
        print("Favicon生成完成")
        
        return img
    
    def generate_background_patterns(self):
        """生成背景图案"""
        print("生成背景图案...")
        
        patterns = [
            ('geometric', self.create_geometric_pattern),
            ('dots', self.create_dots_pattern),
            ('waves', self.create_waves_pattern),
            ('grid', self.create_grid_pattern),
            ('hexagon', self.create_hexagon_pattern)
        ]
        
        for name, pattern_func in patterns:
            img = pattern_func()
            img.save(os.path.join(self.output_dir, f'bg-{name}.png'))
            print(f"背景图案生成完成: bg-{name}.png")
    
    def create_geometric_pattern(self, size=(400, 400)):
        """创建几何图案背景"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制多个几何形状
        for i in range(20):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            shape_size = random.randint(20, 60)
            
            color = random.choice(list(self.colors.values()))
            alpha = random.randint(30, 100)
            color_with_alpha = (*color, alpha)
            
            shape_type = random.choice(['circle', 'square', 'triangle'])
            
            if shape_type == 'circle':
                draw.ellipse([x, y, x + shape_size, y + shape_size], 
                           fill=color_with_alpha)
            elif shape_type == 'square':
                draw.rectangle([x, y, x + shape_size, y + shape_size], 
                             fill=color_with_alpha)
            else:  # triangle
                points = [
                    (x + shape_size//2, y),
                    (x, y + shape_size),
                    (x + shape_size, y + shape_size)
                ]
                draw.polygon(points, fill=color_with_alpha)
        
        return img
    
    def create_dots_pattern(self, size=(400, 400)):
        """创建点状图案背景"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        spacing = 30
        dot_size = 4
        
        for x in range(0, size[0], spacing):
            for y in range(0, size[1], spacing):
                # 添加随机偏移
                offset_x = random.randint(-5, 5)
                offset_y = random.randint(-5, 5)
                
                # 随机颜色
                color = random.choice([self.colors['primary'], self.colors['accent'], self.colors['success']])
                alpha = random.randint(50, 150)
                color_with_alpha = (*color, alpha)
                
                draw.ellipse([x + offset_x, y + offset_y, 
                            x + offset_x + dot_size, y + offset_y + dot_size], 
                           fill=color_with_alpha)
        
        return img
    
    def create_waves_pattern(self, size=(400, 400)):
        """创建波浪图案背景"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制多条波浪线
        for i in range(5):
            y_offset = i * 80 + 50
            amplitude = 30
            frequency = 0.02
            
            points = []
            for x in range(0, size[0], 2):
                y = y_offset + amplitude * math.sin(frequency * x + i)
                points.append((x, y))
            
            # 绘制波浪线
            if len(points) > 1:
                color = list(self.colors.values())[i % len(self.colors)]
                alpha = 80
                color_with_alpha = (*color, alpha)
                
                for j in range(len(points) - 1):
                    draw.line([points[j], points[j + 1]], fill=color_with_alpha, width=3)
        
        return img
    
    def create_grid_pattern(self, size=(400, 400)):
        """创建网格图案背景"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        grid_size = 40
        line_color = (*self.colors['primary'], 30)
        
        # 绘制垂直线
        for x in range(0, size[0], grid_size):
            draw.line([(x, 0), (x, size[1])], fill=line_color, width=1)
        
        # 绘制水平线
        for y in range(0, size[1], grid_size):
            draw.line([(0, y), (size[0], y)], fill=line_color, width=1)
        
        # 在交叉点添加小圆点
        for x in range(0, size[0], grid_size):
            for y in range(0, size[1], grid_size):
                if random.random() > 0.7:  # 随机显示一些点
                    color = random.choice([self.colors['accent'], self.colors['success']])
                    alpha = random.randint(100, 200)
                    dot_color = (*color, alpha)
                    draw.ellipse([x-2, y-2, x+2, y+2], fill=dot_color)
        
        return img
    
    def create_hexagon_pattern(self, size=(400, 400)):
        """创建六边形图案背景"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        hex_size = 25
        spacing = hex_size * 1.5
        
        def draw_hexagon(center_x, center_y, size, color):
            points = []
            for i in range(6):
                angle = i * math.pi / 3
                x = center_x + size * math.cos(angle)
                y = center_y + size * math.sin(angle)
                points.append((x, y))
            draw.polygon(points, outline=color, width=2)
        
        # 绘制六边形网格
        for row in range(-2, size[1] // int(spacing) + 2):
            for col in range(-2, size[0] // int(spacing) + 2):
                x = col * spacing
                y = row * spacing
                
                # 交错排列
                if row % 2 == 1:
                    x += spacing / 2
                
                if random.random() > 0.3:  # 随机显示一些六边形
                    color = random.choice(list(self.colors.values())[:4])
                    alpha = random.randint(50, 120)
                    hex_color = (*color, alpha)
                    draw_hexagon(x, y, hex_size, hex_color)
        
        return img
    
    def generate_tool_icons(self, size=64):
        """生成工具图标"""
        print("生成工具图标...")
        
        icons = [
            ('color-palette', self.create_color_palette_icon),
            ('brush', self.create_brush_icon),
            ('game-controller', self.create_game_controller_icon),
            ('dice', self.create_dice_icon),
            ('calculator', self.create_calculator_icon),
            ('settings', self.create_settings_icon),
            ('home', self.create_home_icon),
            ('star', self.create_star_icon)
        ]
        
        for name, icon_func in icons:
            img = icon_func(size)
            img.save(os.path.join(self.output_dir, f'icon-{name}.png'))
            print(f"工具图标生成完成: icon-{name}.png")
    
    def create_color_palette_icon(self, size):
        """创建调色板图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制调色板主体（椭圆形）
        padding = size // 8
        draw.ellipse([padding, padding, size - padding, size - padding], 
                    fill=self.colors['white'], outline=self.colors['dark'], width=2)
        
        # 绘制颜色点
        colors = [self.colors['error'], self.colors['warning'], self.colors['success'], 
                 self.colors['primary'], self.colors['accent']]
        
        center_x, center_y = size // 2, size // 2
        radius = size // 4
        
        for i, color in enumerate(colors):
            angle = i * 2 * math.pi / len(colors)
            x = center_x + radius * math.cos(angle) - 4
            y = center_y + radius * math.sin(angle) - 4
            draw.ellipse([x, y, x + 8, y + 8], fill=color)
        
        # 绘制画笔
        brush_x = center_x + radius // 2
        brush_y = center_y - radius // 2
        draw.line([brush_x, brush_y, brush_x + 8, brush_y - 8], 
                 fill=self.colors['dark'], width=3)
        draw.ellipse([brush_x + 6, brush_y - 10, brush_x + 10, brush_y - 6], 
                    fill=self.colors['error'])
        
        return img
    
    def create_brush_icon(self, size):
        """创建画笔图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 画笔手柄
        handle_x1 = size // 4
        handle_y1 = size * 3 // 4
        handle_x2 = size * 3 // 4
        handle_y2 = size // 4
        
        draw.line([handle_x1, handle_y1, handle_x2, handle_y2], 
                 fill=self.colors['warning'], width=8)
        
        # 画笔头
        brush_size = size // 8
        draw.ellipse([handle_x2 - brush_size, handle_y2 - brush_size, 
                     handle_x2 + brush_size, handle_y2 + brush_size], 
                    fill=self.colors['error'])
        
        # 颜料滴
        for i in range(3):
            drop_x = handle_x1 + i * 6
            drop_y = handle_y1 + i * 6
            drop_size = 4 - i
            draw.ellipse([drop_x, drop_y, drop_x + drop_size, drop_y + drop_size], 
                        fill=self.colors['primary'])
        
        return img
    
    def create_game_controller_icon(self, size):
        """创建游戏手柄图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 手柄主体
        padding = size // 6
        draw.rounded_rectangle([padding, size//3, size-padding, size*2//3], 
                              radius=size//8, fill=self.colors['dark'], 
                              outline=self.colors['primary'], width=2)
        
        # 左侧按钮 (方向键)
        d_pad_x = size // 4
        d_pad_y = size // 2
        button_size = 4
        
        # 上下键
        draw.rectangle([d_pad_x - button_size//2, d_pad_y - button_size*2, 
                       d_pad_x + button_size//2, d_pad_y + button_size*2], 
                      fill=self.colors['accent'])
        # 左右键
        draw.rectangle([d_pad_x - button_size*2, d_pad_y - button_size//2, 
                       d_pad_x + button_size*2, d_pad_y + button_size//2], 
                      fill=self.colors['accent'])
        
        # 右侧按钮
        button_x = size * 3 // 4
        button_y = size // 2
        colors = [self.colors['success'], self.colors['error'], 
                 self.colors['warning'], self.colors['primary']]
        positions = [(0, -8), (8, 0), (0, 8), (-8, 0)]
        
        for i, (dx, dy) in enumerate(positions):
            draw.ellipse([button_x + dx - 3, button_y + dy - 3, 
                         button_x + dx + 3, button_y + dy + 3], 
                        fill=colors[i])
        
        return img
    
    def create_dice_icon(self, size):
        """创建骰子图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 骰子主体（立方体效果）
        cube_size = size * 2 // 3
        start_x = size // 6
        start_y = size // 6
        
        # 正面
        draw.rectangle([start_x, start_y, start_x + cube_size, start_y + cube_size], 
                      fill=self.colors['white'], outline=self.colors['dark'], width=2)
        
        # 右侧面（3D效果）
        offset = cube_size // 4
        right_points = [
            (start_x + cube_size, start_y),
            (start_x + cube_size + offset, start_y - offset),
            (start_x + cube_size + offset, start_y + cube_size - offset),
            (start_x + cube_size, start_y + cube_size)
        ]
        draw.polygon(right_points, fill=self.colors['light'], outline=self.colors['dark'], width=1)
        
        # 顶面
        top_points = [
            (start_x, start_y),
            (start_x + offset, start_y - offset),
            (start_x + cube_size + offset, start_y - offset),
            (start_x + cube_size, start_y)
        ]
        draw.polygon(top_points, fill=self.colors['light'], outline=self.colors['dark'], width=1)
        
        # 骰子点数（6点）
        dot_size = 3
        dots_positions = [
            (start_x + cube_size//4, start_y + cube_size//4),
            (start_x + cube_size*3//4, start_y + cube_size//4),
            (start_x + cube_size//4, start_y + cube_size//2),
            (start_x + cube_size*3//4, start_y + cube_size//2),
            (start_x + cube_size//4, start_y + cube_size*3//4),
            (start_x + cube_size*3//4, start_y + cube_size*3//4)
        ]
        
        for x, y in dots_positions:
            draw.ellipse([x - dot_size, y - dot_size, x + dot_size, y + dot_size], 
                        fill=self.colors['error'])
        
        return img
    
    def create_calculator_icon(self, size):
        """创建计算器图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 计算器主体
        padding = size // 8
        draw.rounded_rectangle([padding, padding, size - padding, size - padding], 
                              radius=size//12, fill=self.colors['dark'], 
                              outline=self.colors['primary'], width=2)
        
        # 显示屏
        screen_padding = size // 5
        draw.rectangle([screen_padding, screen_padding, 
                       size - screen_padding, size // 2], 
                      fill=self.colors['success'], outline=self.colors['white'], width=1)
        
        # 显示数字 "123"
        try:
            # 尝试使用系统字体
            font_size = size // 8
            # 这里简单用文字，实际可能需要处理字体
            draw.text((screen_padding + 4, screen_padding + 4), "123", 
                     fill=self.colors['white'])
        except:
            # 如果没有字体，绘制简单的数字形状
            pass
        
        # 按钮网格
        button_size = size // 8
        button_spacing = size // 6
        start_x = size // 4
        start_y = size * 5 // 8
        
        colors = [self.colors['white'], self.colors['accent'], 
                 self.colors['warning'], self.colors['error']]
        
        for row in range(2):
            for col in range(4):
                if row * 4 + col >= len(colors):
                    break
                x = start_x + col * button_spacing
                y = start_y + row * button_spacing
                color = colors[row * 4 + col] if row * 4 + col < len(colors) else self.colors['white']
                
                draw.rectangle([x, y, x + button_size, y + button_size], 
                              fill=color, outline=self.colors['dark'], width=1)
        
        return img
    
    def create_settings_icon(self, size):
        """创建设置图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        center_x, center_y = size // 2, size // 2
        outer_radius = size // 3
        inner_radius = size // 6
        
        # 绘制齿轮
        num_teeth = 8
        for i in range(num_teeth):
            angle1 = i * 2 * math.pi / num_teeth
            angle2 = (i + 0.5) * 2 * math.pi / num_teeth
            angle3 = (i + 1) * 2 * math.pi / num_teeth
            
            # 外齿
            x1 = center_x + outer_radius * math.cos(angle1)
            y1 = center_y + outer_radius * math.sin(angle1)
            x2 = center_x + outer_radius * math.cos(angle2)
            y2 = center_y + outer_radius * math.sin(angle2)
            x3 = center_x + outer_radius * math.cos(angle3)
            y3 = center_y + outer_radius * math.sin(angle3)
            
            # 内齿连接点
            inner_angle1 = angle1 + 0.3 * 2 * math.pi / num_teeth
            inner_angle2 = angle3 - 0.3 * 2 * math.pi / num_teeth
            ix1 = center_x + (inner_radius + 10) * math.cos(inner_angle1)
            iy1 = center_y + (inner_radius + 10) * math.sin(inner_angle1)
            ix2 = center_x + (inner_radius + 10) * math.cos(inner_angle2)
            iy2 = center_y + (inner_radius + 10) * math.sin(inner_angle2)
            
            # 绘制齿轮齿
            points = [(x1, y1), (x2, y2), (x3, y3), (ix2, iy2), (ix1, iy1)]
            draw.polygon(points, fill=self.colors['primary'], outline=self.colors['dark'], width=1)
        
        # 中心圆
        draw.ellipse([center_x - inner_radius, center_y - inner_radius, 
                     center_x + inner_radius, center_y + inner_radius], 
                    fill=self.colors['white'], outline=self.colors['dark'], width=2)
        
        # 中心孔
        hole_radius = inner_radius // 2
        draw.ellipse([center_x - hole_radius, center_y - hole_radius, 
                     center_x + hole_radius, center_y + hole_radius], 
                    fill=self.colors['dark'])
        
        return img
    
    def create_home_icon(self, size):
        """创建主页图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 房屋主体
        house_width = size * 2 // 3
        house_height = size // 2
        house_x = (size - house_width) // 2
        house_y = size - house_height - size // 8
        
        draw.rectangle([house_x, house_y, house_x + house_width, house_y + house_height], 
                      fill=self.colors['warning'], outline=self.colors['dark'], width=2)
        
        # 屋顶
        roof_points = [
            (house_x - size//8, house_y),
            (size // 2, size // 6),
            (house_x + house_width + size//8, house_y)
        ]
        draw.polygon(roof_points, fill=self.colors['error'], outline=self.colors['dark'], width=2)
        
        # 门
        door_width = house_width // 3
        door_height = house_height * 2 // 3
        door_x = house_x + (house_width - door_width) // 2
        door_y = house_y + house_height - door_height
        
        draw.rectangle([door_x, door_y, door_x + door_width, door_y + door_height], 
                      fill=self.colors['dark'])
        
        # 门把手
        handle_x = door_x + door_width - 4
        handle_y = door_y + door_height // 2
        draw.ellipse([handle_x, handle_y - 2, handle_x + 4, handle_y + 2], 
                    fill=self.colors['warning'])
        
        # 窗户
        window_size = house_width // 5
        window_x = house_x + window_size // 2
        window_y = house_y + window_size // 2
        
        draw.rectangle([window_x, window_y, window_x + window_size, window_y + window_size], 
                      fill=self.colors['light'], outline=self.colors['dark'], width=1)
        
        # 窗户十字
        draw.line([window_x + window_size//2, window_y, 
                  window_x + window_size//2, window_y + window_size], 
                 fill=self.colors['dark'], width=1)
        draw.line([window_x, window_y + window_size//2, 
                  window_x + window_size, window_y + window_size//2], 
                 fill=self.colors['dark'], width=1)
        
        return img
    
    def create_star_icon(self, size):
        """创建星星图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        center_x, center_y = size // 2, size // 2
        outer_radius = size // 3
        inner_radius = size // 6
        
        # 五角星的点
        points = []
        for i in range(10):
            angle = i * math.pi / 5 - math.pi / 2  # 从顶部开始
            if i % 2 == 0:  # 外点
                radius = outer_radius
            else:  # 内点
                radius = inner_radius
            
            x = center_x + radius * math.cos(angle)
            y = center_y + radius * math.sin(angle)
            points.append((x, y))
        
        # 绘制五角星
        draw.polygon(points, fill=self.colors['warning'], outline=self.colors['dark'], width=2)
        
        # 添加光晕效果
        for i in range(3):
            glow_radius = outer_radius + i * 5
            glow_alpha = 50 - i * 15
            color_with_alpha = (*self.colors['warning'], glow_alpha)
            
            glow_points = []
            for j in range(10):
                angle = j * math.pi / 5 - math.pi / 2
                if j % 2 == 0:
                    radius = glow_radius
                else:
                    radius = inner_radius + i * 2
                
                x = center_x + radius * math.cos(angle)
                y = center_y + radius * math.sin(angle)
                glow_points.append((x, y))
            
            # 注意：PIL可能不支持alpha的polygon，这里简化处理
            
        return img
    
    def generate_decorative_elements(self):
        """生成装饰性元素"""
        print("生成装饰性元素...")
        
        # 生成粒子效果图片
        self.create_particles_texture()
        
        # 生成渐变背景
        self.create_gradient_backgrounds()
        
        # 生成边框装饰
        self.create_border_decorations()
    
    def create_particles_texture(self, size=(800, 600)):
        """创建粒子纹理"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 生成随机粒子
        for _ in range(200):
            x = random.randint(0, size[0])
            y = random.randint(0, size[1])
            particle_size = random.randint(1, 4)
            
            color = random.choice(list(self.colors.values())[:5])  # 只使用前5种颜色
            alpha = random.randint(30, 150)
            color_with_alpha = (*color, alpha)
            
            draw.ellipse([x, y, x + particle_size, y + particle_size], 
                        fill=color_with_alpha)
        
        img.save(os.path.join(self.output_dir, 'particles-texture.png'))
        print("粒子纹理生成完成: particles-texture.png")
    
    def create_gradient_backgrounds(self):
        """创建渐变背景"""
        gradients = [
            ('primary-accent', self.colors['primary'], self.colors['accent']),
            ('secondary-success', self.colors['secondary'], self.colors['success']),
            ('dark-primary', self.colors['dark'], self.colors['primary']),
            ('warning-error', self.colors['warning'], self.colors['error'])
        ]
        
        for name, color1, color2 in gradients:
            img = self.create_gradient(color1, color2)
            img.save(os.path.join(self.output_dir, f'gradient-{name}.png'))
            print(f"渐变背景生成完成: gradient-{name}.png")
    
    def create_gradient(self, color1, color2, size=(400, 300), direction='horizontal'):
        """创建渐变图片"""
        img = Image.new('RGB', size, color1)
        draw = ImageDraw.Draw(img)
        
        if direction == 'horizontal':
            for x in range(size[0]):
                ratio = x / size[0]
                r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
                g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
                b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
                
                draw.line([(x, 0), (x, size[1])], fill=(r, g, b))
        else:  # vertical
            for y in range(size[1]):
                ratio = y / size[1]
                r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
                g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
                b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
                
                draw.line([(0, y), (size[0], y)], fill=(r, g, b))
        
        return img
    
    def create_border_decorations(self):
        """创建边框装饰"""
        decorations = [
            ('corner-ornament', self.create_corner_ornament),
            ('line-divider', self.create_line_divider),
            ('dot-border', self.create_dot_border)
        ]
        
        for name, decoration_func in decorations:
            img = decoration_func()
            img.save(os.path.join(self.output_dir, f'decoration-{name}.png'))
            print(f"装饰元素生成完成: decoration-{name}.png")
    
    def create_corner_ornament(self, size=(64, 64)):
        """创建角落装饰"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 绘制装饰性的角落图案
        center = size[0] // 2
        
        # 主要形状
        draw.arc([4, 4, size[0]-4, size[1]-4], 0, 90, fill=self.colors['accent'], width=3)
        
        # 装饰点
        for i in range(3):
            x = 8 + i * 8
            y = 8 + i * 8
            draw.ellipse([x-2, y-2, x+2, y+2], fill=self.colors['primary'])
        
        return img
    
    def create_line_divider(self, size=(200, 20)):
        """创建线条分隔符"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        y = size[1] // 2
        
        # 渐变线条
        for x in range(size[0]):
            alpha = int(255 * (1 - abs(x - size[0]//2) / (size[0]//2)))
            color_with_alpha = (*self.colors['primary'], alpha)
            draw.line([(x, y-1), (x, y+1)], fill=color_with_alpha)
        
        # 中心装饰
        center_x = size[0] // 2
        draw.ellipse([center_x-4, y-4, center_x+4, y+4], fill=self.colors['accent'])
        
        return img
    
    def create_dot_border(self, size=(300, 20)):
        """创建点状边框"""
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        dot_spacing = 15
        dot_size = 3
        y = size[1] // 2
        
        for x in range(0, size[0], dot_spacing):
            # 交替颜色
            color = self.colors['primary'] if (x // dot_spacing) % 2 == 0 else self.colors['accent']
            draw.ellipse([x-dot_size, y-dot_size, x+dot_size, y+dot_size], fill=color)
        
        return img
    
    def generate_all_images(self):
        """生成所有图片资源"""
        print("开始生成所有图片资源...")
        print("=" * 50)
        
        # 生成Logo和Favicon
        self.generate_logo()
        self.generate_favicon()
        
        # 生成背景图案
        self.generate_background_patterns()
        
        # 生成工具图标
        self.generate_tool_icons()
        
        # 生成装饰元素
        self.generate_decorative_elements()
        
        print("=" * 50)
        print("所有图片资源生成完成！")
        print(f"图片保存在: {os.path.abspath(self.output_dir)}")


def main():
    """主函数"""
    print("趣味互动工具合集 - 图片资源生成器")
    print("=" * 50)
    
    try:
        # 检查PIL库
        from PIL import Image
        print("PIL库检查通过")
    except ImportError:
        print("错误: 请先安装PIL库")
        print("安装命令: pip install Pillow")
        return
    
    # 创建生成器并生成所有图片
    generator = ImageGenerator()
    generator.generate_all_images()
    
    print("\n图片生成完成！现在你可以启动网站查看效果了。")


if __name__ == "__main__":
    main()
