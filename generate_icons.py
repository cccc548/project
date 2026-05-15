"""生成TabBar图标的辅助脚本 - 运行一次即可"""
from PIL import Image, ImageDraw
import os

ICON_SIZE = 81
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "static", "tab")

def create_icon(filename, shape, color, bg=None):
    """创建简单的图标"""
    img = Image.new("RGBA", (ICON_SIZE, ICON_SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    margin = 16
    
    if shape == "home":
        # 简单的房子形状
        points = [
            (ICON_SIZE // 2, margin),
            (ICON_SIZE - margin, ICON_SIZE // 2),
            (ICON_SIZE - margin - 10, ICON_SIZE // 2),
            (ICON_SIZE - margin - 10, ICON_SIZE - margin),
            (margin + 10, ICON_SIZE - margin),
            (margin + 10, ICON_SIZE // 2),
            (margin, ICON_SIZE // 2),
        ]
        draw.polygon(points, fill=color)
    elif shape == "history":
        # 简单的时钟形状
        cx, cy, r = ICON_SIZE // 2, ICON_SIZE // 2, ICON_SIZE // 2 - margin
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, width=3)
        draw.line([cx, cy, cx, cy - r + 8], fill=color, width=3)
        draw.line([cx, cy, cx + r - 12, cy], fill=color, width=3)
    elif shape == "guide":
        # 简单的书本形状
        draw.rectangle([margin, margin, ICON_SIZE - margin, ICON_SIZE - margin],
                       outline=color, width=3)
        draw.line([ICON_SIZE // 2, margin, ICON_SIZE // 2, ICON_SIZE - margin],
                  fill=color, width=2)
        # 横线
        for y in range(margin + 12, ICON_SIZE - margin, 12):
            draw.line([margin + 8, y, ICON_SIZE // 2 - 6, y], fill=color, width=1)
    
    img.save(os.path.join(OUTPUT_DIR, filename))

if __name__ == "__main__":
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    gray = (138, 138, 138, 255)
    active = (233, 69, 96, 255)
    
    create_icon("home.png", "home", gray)
    create_icon("home-active.png", "home", active)
    create_icon("history.png", "history", gray)
    create_icon("history-active.png", "history", active)
    create_icon("guide.png", "guide", gray)
    create_icon("guide-active.png", "guide", active)
    
    print("图标生成完成！")
