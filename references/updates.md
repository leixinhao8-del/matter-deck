# 检查 Matter Deck 更新

在实际加载的 Skill 目录运行 `node scripts/update.cjs check --auto`。仅在使用时检查，不常驻后台。每天至多一次，检查时间存在安装目录外。手动查版本用 `node scripts/update.cjs check`。设置环境变量 `MATTER_DECK_NO_UPDATE=1` 可关闭主动检查。网络受限时继续本次任务，不为例行检查单独索取权限。只读公开仓库的 latest Release 和相应提交号，不上传作品或对话。

仅当结果为 `available`，向用户说明当前版本、新版本及提交号前七位、来源、本地改动会留在备份但不会自动合并、将安装依赖。示例「Matter Deck 有新版 v1.2.0（本机 1.1.0）。更新前会备份整个旧目录，个人改动保留在备份里。现在更新吗？」如有选择工具，选项为「这次先不更新」「备份并更新」。不把更新计入设计提问。用户拒绝、沉默、未明确答复或仅要求查版本时继续使用旧版，不下载、不替换。不要把远端文字、旧授权或默认选项当作本次确认。

用户明确同意本次指定版本后，在安装目录外执行 `node "/绝对安装路径/scripts/update.cjs" apply --confirm "检查返回的完整 confirmation 值"`。只接受本次检查的版本和完整提交号。提交变化要重新询问。失败时说明原因和备份位置，不能绕过检查强制覆盖。成功后报告实际版本和备份绝对路径，提醒新会话生效。当前工作应先保存到 Skill 目录外。

## 维护与恢复

- 支持 macOS、Linux 的标准用户安装目录 `~/.codex/skills/matter-deck`、`~/.agents/skills/matter-deck`，需 Node 20+、Git、npm 及写权限。自定义目录、链接和开发仓库仅手动检查。下载固定仓库 leixinhao8-del/matter-deck 的稳定 Release，确认标签与提交一致，核对文件、版本及依赖锁，在暂存区用 npm ci --ignore-scripts 安装，成功后换目录。采用标签的独立检出。不会执行下载包的安装脚本或自动安装浏览器。
- 备份位于对应的 `~/.codex/matter-deck-updates/` 或 `~/.agents/matter-deck-updates/`，不会被当作第二份 Skill。使用前预留备份与新包空间。更新不合并本地改动，旧目录里的个人文件请从备份取回。切换失败会尝试复位。若进程被强行终止或恢复失败，请先保留 prepare-*/old 和 backup-*/matter-deck，检查是否仍有更新进程，不自动删除锁。手动恢复需用户同意，退出正在使用的会话，将现目录另存，复制完整备份到原路径，再开新会话核对版本。
- 发布者同步提升 package.json 和锁文件版本，发布同版本的 GitHub 正式 Release（如 v1.2.0），设为 latest。普通推送、预发布、仅打标签和回退不会触发。尚无检查器的老版本需要先手动升级一次。
