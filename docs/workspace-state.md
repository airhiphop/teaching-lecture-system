# Workspace State

页面会持久化当前工作位置，避免刷新后回到默认册别。

## State Fields

- `course`：当前课程包 ID，例如 `high-school-math`。
- `volume`：当前册别 ID，例如 `g11a`。
- `content`：当前目录项/内容 ID，例如 `g11a-sec-01-02`。

## Restore Order

1. 优先读取地址栏参数。
2. 如果地址栏没有参数，则读取本地缓存。
3. 如果缓存或参数已失效，则回退到当前课程/册别的第一个有效目录项。

示例：

```text
/?course=high-school-math&volume=g11a&content=g11a-sec-01-02
```

当前阶段不持久化授课模式。刷新后默认回到编辑模式，避免浏览器全屏权限和页面恢复状态互相干扰。
