python3 << 'EOF'
import json

# 文件列表和路径
files_to_serialize = [
    ("package.json", "/testbed/blog-platform/package.json"),
    ("playwright.config.js", "/testbed/blog-platform/playwright.config.js"),
    ("create-edit-post.html", "/testbed/blog-platform/src/pages/create-edit-post.html"),
    ("dashboard.html", "/testbed/blog-platform/src/pages/dashboard.html"),
    ("index.html", "/testbed/blog-platform/src/pages/index.html"),
    ("login.html", "/testbed/blog-platform/src/pages/login.html"),
    ("register.html", "/testbed/blog-platform/src/pages/register.html"),
    ("main.css", "/testbed/blog-platform/src/styles/main.css"),
    ("auth.js", "/testbed/blog-platform/src/scripts/auth.js"),
    ("dashboard.js", "/testbed/blog-platform/src/scripts/dashboard.js"),
    ("post.js", "/testbed/blog-platform/src/scripts/post.js"),
    ("example.spec.js", "/testbed/blog-platform/tests/example.spec.js")
]

# 创建序列化数据
output_lines = []

for file_name, file_path in files_to_serialize:
    # 读取文件内容
    with open(file_name, "r", encoding="utf-8") as f:
        content = f.read()
    
    # 添加文件名(不带/testbed前缀)
    output_lines.append(file_name)
    
    # 创建JSON对象并格式化(带缩进)
    json_obj = {
        "content": content,
        "file_path": file_path
    }
    json_str = json.dumps(json_obj, ensure_ascii=False, indent=2)
    output_lines.append(json_str)
    
    # 添加空行分隔
    output_lines.append("")

# 写入文件
with open("serialized_files.json", "w", encoding="utf-8") as f:
    f.write("\n".join(output_lines))

print("序列化完成!")
print(f"共序列化 {len(files_to_serialize)} 个文件")
print("格式: 文件名 + JSON对象(缩进) + 空行")
EOF