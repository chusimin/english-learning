import markdown
import os

def convert_md_to_html(md_file_path, html_file_path):
    # 读取Markdown文件
    with open(md_file_path, 'r', encoding='utf-8') as f:
        md_content = f.read()
    
    # 转换为HTML
    html_content = markdown.markdown(md_content, extensions=['tables', 'fenced_code', 'toc'])
    
    # 添加HTML模板
    full_html = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>英语单词学习产品市场调研报告</title>
    <style>
        /* 全局样式 */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Microsoft YaHei', sans-serif;
            line-height: 1.8;
            color: #333;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        /* 导航菜单 */
        .nav-menu {
            position: fixed;
            left: 20px;
            top: 20px;
            width: 200px;
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            overflow-y: auto;
            max-height: 90vh;
        }
        .nav-menu ul {
            list-style-type: none;
            padding-left: 0;
        }
        .nav-menu li {
            margin-bottom: 10px;
        }
        .nav-menu a {
            color: #333;
            text-decoration: none;
            font-weight: 500;
        }
        .nav-menu a:hover {
            color: #3498db;
            text-decoration: underline;
        }
        /* 容器 */
        .container {
            margin-left: 240px;
        }
        /* 头部 */
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding: 20px;
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header h1 {
            font-size: 2.5em;
            color: #2c3e50;
            margin-bottom: 10px;
        }
        .header .subtitle {
            font-size: 1.2em;
            color: #666;
            margin-bottom: 10px;
        }
        .header .report-meta {
            font-size: 0.9em;
            color: #999;
        }
        /* 章节 */
        .section {
            margin-bottom: 40px;
            padding: 20px;
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .section h2 {
            font-size: 2em;
            color: #2c3e50;
            margin-bottom: 20px;
            border-bottom: 2px solid #3498db;
            padding-bottom: 8px;
        }
        .section h3 {
            font-size: 1.5em;
            color: #2c3e50;
            margin-bottom: 15px;
        }
        .section h4 {
            font-size: 1.2em;
            color: #2c3e50;
            margin-bottom: 10px;
        }
        /* 段落 */
        p {
            margin-bottom: 20px;
            text-indent: 2em;
        }
        /* 列表 */
        ul, ol {
            margin-left: 40px;
            margin-bottom: 20px;
        }
        li {
            margin-bottom: 10px;
            line-height: 1.8;
        }
        /* 表格 */
        table {
            border-collapse: collapse;
            width: 100%;
            margin-bottom: 30px;
            background-color: white;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        th, td {
            border: 1px solid #ddd;
            padding: 15px;
            text-align: left;
            line-height: 1.6;
        }
        th {
            background-color: #3498db;
            color: white;
            font-weight: bold;
        }
        tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        tr:hover {
            background-color: #e3f2fd;
        }
        /* 代码 */
        code {
            background-color: #e8f4f8;
            padding: 3px 8px;
            border-radius: 4px;
            font-family: 'Courier New', Courier, monospace;
            font-size: 0.95em;
        }
        pre {
            background-color: #e8f4f8;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin-bottom: 20px;
            border-left: 4px solid #3498db;
        }
        /* 引用 */
        blockquote {
            border-left: 5px solid #3498db;
            padding: 15px 20px;
            margin-left: 0;
            margin-bottom: 20px;
            color: #555;
            font-style: italic;
            background-color: #f8f9fa;
            border-radius: 4px;
        }
        /* 链接 */
        a {
            color: #3498db;
            text-decoration: none;
            font-weight: 500;
        }
        a:hover {
            text-decoration: underline;
            color: #2980b9;
        }
        /* 高亮区域 */
        .highlight {
            background-color: #e8f4f8;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
            border-left: 4px solid #3498db;
        }
        .highlight h3 {
            margin-top: 0;
        }
    </style>
</head>
<body>
    <!-- 导航菜单 -->
    <nav class="nav-menu">
        <ul>
            <li><a href="#executive">📊 执行摘要</a></li>
            <li><a href="#market">📈 市场分析</a></li>
            <li><a href="#user">👥 用户分析</a></li>
            <li><a href="#competitor">🧐 竞品分析</a></li>
            <li><a href="#tech">🔧 技术方案</a></li>
            <li><a href="#business">💰 商业模式</a></li>
            <li><a href="#implementation">🚀 实施计划</a></li>
            <li><a href="#risk">⚠️ 风险分析</a></li>
            <li><a href="#conclusion">📝 结论</a></li>
        </ul>
    </nav>

    <div class="container">
        <!-- 头部 -->
        <div class="header">
            <h1>📚 英语单词学习产品市场调研报告</h1>
            <div class="subtitle">全面市场分析 · 用户需求洞察 · 竞品对比分析 · 发展战略规划</div>
            <div class="report-meta">
                报告日期：2026年4月1日 | 项目状态：深度调研阶段 | 文档版本：V1.0
            </div>
        </div>

        <!-- 章节内容 -->
        {content}
    </div>
</body>
</html>"""
    
    # 写入HTML文件
    with open(html_file_path, 'w', encoding='utf-8') as f:
        f.write(full_html.replace('{content}', html_content))
    
    print(f"HTML文件已成功生成: {html_file_path}")

if __name__ == "__main__":
    md_file = "/Users/your-name/Documents/trae_projects/英语单词记录卡/市场调研报告.md"
    html_file = "/Users/your-name/Documents/trae_projects/英语单词记录卡/市场调研报告.html"
    
    if os.path.exists(md_file):
        convert_md_to_html(md_file, html_file)
    else:
        print(f"错误: 未找到Markdown文件 {md_file}")