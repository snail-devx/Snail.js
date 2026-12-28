# 方法

## formatBytes

**核心用途**：把字节数格式化为带单位的字符串（B、KB、MB、GB、TB、PB、EB、ZB、YB）。

**解决什么问题**：文件下载、上传进度等场景下把原始字节数转成人类可读的体积文案，省去手写对数与单位换算。

```ts
function formatBytes(bytes: number, decimals: number = 2): string
```

- `bytes`：字节数，需为非负数。
- `decimals`：保留小数位数，默认 `2`；内部经 `toFixed(decimals)` 后再 `parseFloat`，末尾无意义的 0 会被去掉。
- 返回：格式化结果，例如 `"512B"`、`"1.23KB"`；非数字、`NaN`、负数或 `0` 均返回 `"0B"`。
- **注意**：
  - 采用 **1024 进制**（二进制单位，1 KB = 1024 B）。
  - 源码注释只列到 PB，实际单位数组支持到 YB，并对超出部分做索引钳制。

# 示例

```ts
import { formatBytes } from "snail.core";

formatBytes(0);            // "0B"
formatBytes(512);          // "512B"
formatBytes(1024 * 1.5);   // "1.5KB"
formatBytes(-1);           // "0B"
```

# 常见错误

- 期望十进制单位（1 KB = 1000 B）或 `MiB` 标记；本实现固定 1024 进制且使用 `KB`/`MB` 名称。
- 传入字符串数字（如 `"1024"`），因 `typeof bytes !== 'number'` 直接返回 `"0B"`。
