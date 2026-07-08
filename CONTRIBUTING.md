# Contributing Guide / 贡献指南

Thank you for your interest in contributing to this project! / 感谢你对本项目的关注！

---

## Getting Started / 开始之前

1. Fork this repository and clone it locally.
   Fork 本仓库并克隆到本地。

2. Create a feature branch from `main`:
   从 `main` 分支创建功能分支：
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make your changes and test thoroughly.
   进行修改并充分测试。

## Code Style / 代码风格

- Use single quotes for strings. / 字符串使用单引号。
- Use 2-space indentation. / 使用 2 空格缩进。
- Add comments in English for public functions; Chinese comments are welcome for internal logic. / 公开函数使用英文注释，内部逻辑欢迎使用中文注释。
- Follow the existing naming conventions (camelCase for variables/functions, UPPER_SNAKE_CASE for constants). / 遵循现有命名规范（变量/函数用 camelCase，常量用 UPPER_SNAKE_CASE）。

## Testing / 测试

Since this is a Tampermonkey userscript, testing is done manually in the browser:

由于这是一个油猴脚本，测试需要在浏览器中手动完成：

- Verify the download button appears on Pinterest image cards. / 确认下载按钮正常出现在图片卡片上。
- Test downloading images at various resolutions. / 测试不同分辨率图片的下载。
- Test video download (if `TRY_VIDEO` is enabled). / 测试视频下载（开启 `TRY_VIDEO` 时）。
- Verify the button does not interfere with Pinterest's normal interactions (clicking to open Pin detail, hover effects, etc.). / 确认按钮不干扰 Pinterest 的正常交互（点击打开详情、悬停效果等）。
- Test on both the home feed and individual Pin pages. / 在首页信息流和单个 Pin 页面上分别测试。

## Submitting Changes / 提交变更

1. Commit your changes with clear, descriptive commit messages. / 使用清晰的提交信息提交变更。
2. Push to your fork and open a Pull Request. / 推送到你的 Fork 并创建 Pull Request。
3. Describe what your changes do and why in the PR description. / 在 PR 描述中说明变更内容和原因。

### Commit Message Format / 提交信息格式

```
type: short description

Optional longer explanation.
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`

## Reporting Issues / 报告问题

When reporting a bug, please include:

报告 Bug 时请提供以下信息：

- Browser name and version / 浏览器名称和版本
- Tampermonkey version / Tampermonkey 版本
- Script version (check the `@version` header) / 脚本版本（查看 `@version` 头部）
- Steps to reproduce the issue / 复现步骤
- Expected vs. actual behavior / 期望行为与实际行为
- Screenshots if applicable / 相关截图（如有）

---

Thanks again for contributing! / 再次感谢你的贡献！
