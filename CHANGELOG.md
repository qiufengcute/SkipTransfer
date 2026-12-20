# CHANGELOG

> `Default Tranfer` 更改后需按以下步骤操作才可同步新增的中转：
> 1. 打开管理插件页面
> 2. 找到此扩展
> 3. 点击`检查视图`后的`服务工作进程`
> 4. 找到并打开顶栏中的`应用程序` (没有就点击 `+` 添加)
> 5. 展开`扩展存储`
> 6. 点击`本地`
> 7. 双击密钥`SkipTransfer_First`对应的值
> 8. 改为`true`
>
> ⚠️ 执行后将会清空你自定义的中转

## 1.3.1 - 2026-12-20

- [DSL] 新增 `text.length > 1000` 长度限制，超长 DSL 抛 `DSLParseError`
- [DSL] 新增 `atob` padding 补全
- [DSL] 新增 `atob` URL-safe 兼容
- [Storage] 修复 `getIsFirst` 竞态问题

## 1.3.0 - 2026-11-15
- [Service Worker] 修复 `SkipTransfer_First` 标志判断错误导致用户自定义规则每次都被默认规则覆盖的问题
- [Service Worker] 修复向 DSL 解析器传入无协议 URL 导致 `Arg` / `UrlArg` 指令无法解析的问题
- [DSL] 修复语法正则强制要求数据指令，导致 `[Arg(...)]` 、 `[UrlArg()]` 等无数据指令表达式解析失败的问题
- [DSL] 修复 `Element` 指令读取元素属性时因 `this` 丢失抛出 `Illegal invocation` 的问题
- [DSL] 修复 `chrome.scripting.executeScript` 失败或无返回结果时解析 Promise 永久挂起的问题
- [DSL] 修复 `=> BASE64` 后处理使用 `atob` 直接解码导致 UTF-8 内容（如中文 URL）出现乱码的问题
- [Sidebar] 修复图标元素判空在 `addEventListener` 之后执行导致潜在崩溃的问题
- [Sidebar] 修复规则名称/主页未转义直接拼接 `innerHTML` 可能破坏页面结构的问题
- [Default Transfer] 修复 MC百科规则 `url` 包含 `https://` 前缀导致永不命中的问题

## 1.2.0 - 2026-10-16
- [Service Worker] 修复访问的网站路径结尾带 `/` 时无法正常匹配的问题

## 1.1.0 - 2026-10-07
- [DSL] 添加 `UrlArg` 选择器指令
- [DSL] 为 `Arg` 选择器指令添加选择直接位于 `?` 后的参数的功能
- [Default Transfer] 添加 MC百科 (`https://mcmod.cn`)

## 1.0.0 - 2026-08-31
- 初始版本！🎉
