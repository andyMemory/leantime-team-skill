# Team MCP 1.x 工具速查

以实时发现的工具定义为准。下文列出参数名和约束以便选择工具。按业务语言向用户说明，无需让用户自己编写请求。只传工具声明的字段，不提供账号、角色或租户替代当前身份。

## 读取

| 工具 | 参数和用途 |
| --- | --- |
| `team_context` | 无参数。当前用户、产品线角色、建项资格、版本、时区和当前时间 |
| `team_projects` | 可分页。按实际成员关系和授权范围列项目 |
| `team_people` | `line`。仅有建项资格的产品线可查。已有项目用当前成员 |
| `team_project` | `projectId`，可加 `includeBaseline`。查当前项目、权限、成员、状态、目标、里程碑、迭代及批次 |
| `team_tasks` | 可分页。可选 `projectId`、`mine`、`includeDone`。默认本人未完成，查全组须给定项目 |
| `team_task` | `projectId`、`taskId`。查内容、关系、近期评论、缺陷、可用动作 |
| `team_changes` | `projectId`，可分页。查看申请、决定及时间 |
| `team_receipt` | `previewId`。查询本人提交回执 |

分页默认 30，`limit` 为 1 到 100。将前一页的 `nextAfterId` 原样传入 `afterId`，直到返回空值。换项目或更改筛选条件重新开始。只有读完所需范围才能给出总数。遇到下一页游标不变，停止并说明缺口。

## 建项与拆解

- `team_plan` 需要 `line, code, kind, name, brief, start, end, memberIds, goals, milestones, tasks`。`kind` 选 `research` 或 `delivery`。可选 `leadId` 和 `sprints`。成员编号取自可用人员。编号用大写字母、数字及点、下划线或短横线，以字母或数字开头。编号与名称合计不超过 97 字符。
- `team_hub` 需要 `line`。仅支持统一研发的服务提供这个工具，仅配置指定的经理可首次建立。不能用它另建个人项目。
- `team_extend` 需要 `projectId, goals, milestones, tasks`，可选 `sprints`。统一研发项目另需 `direction, version`，例如版本 `V1.2`。既有项目先看[共享研发与发布](shared-research.md)。
- 每组数据用批内唯一 `key`，首字符英文字母，之后可含字母、数字、短横线和下划线，总长不超过 48。关联只在同批使用。保存后使用回执返回的真实编号。
- `goals` 需要 `key, title, metric, baseline, target, unit, acceptance`。单位选 `number, percent, currency`，计量细节写入指标。不接受空的衡量条件或相同的基线和目标。
- `milestones` 需要 `key, title, ownerId, goals, start, end, acceptance`，其中 `goals` 是本批目标 key 的列表，`after` 可列同批前置里程碑的 key。
- `sprints` 需要 `key, name, start, end`。名称不超过 45 字符。
- `tasks` 需要 `key, milestone, title, description, acceptance, ownerId, start, end`。可选 `sprint, after, due, hours, type`。`milestone`、`sprint` 引用同批对应的 key，`after` 列出前置任务 key。`type` 可取 `task, story, bug`，缺陷另需 `impact`。
- `delivery` 对象需要 `mode, deliverable, unit, quantity, acceptance, batches`。`mode` 取 `single, batches, firstArticle`。`batches` 每项需要 `milestone, quantity`，首件模式另需 `releaseCriteria`。仅支持正整数批量。
- `team_milestone` 需要 `projectId, title, ownerId, goalIds, start, end, acceptance`，可选 `afterIds`。统一研发还需要 `version`，方向由已有目标确定。
- `team_sprint` 需要 `projectId, name, start, end`。
- `team_add_task` 需要 `projectId, milestoneId, title, description, acceptance, ownerId, start, end`。可选 `sprintId, afterIds, hours, due, type, impact`。不要把本批 key 传给已有项目。

## 任务与变更

统一研发项目申请一级任务时，`team_request` 传 `projectId, reason, proposal, newTask`。`newTask` 采用 `team_add_task` 的字段，去掉 `projectId, ownerId`。不得同传 `taskId` 或 `schedule`。用 `team_decide` 批准时会直接创建该任务。其他申请的批准不会自动改动任务。

前五项均需 `projectId, taskId`。任务文本使用纯文本，不能含尖括号或空白占位。新建和修改时标题建议简短。状态编号以本项目查询结果为准。

| 工具 | 其他参数 |
| --- | --- |
| `team_edit` | 按需传 `title, description, acceptance, statusId, priority`。优先级 1 最高、5 最低。关闭需 `result`，替换已有富文本需明确许可和 `replaceRichText` |
| `team_defect` | `impact, containment, cause, correction, prevention, verification` 按阶段补。`submitForReview` 提交验证 |
| `team_transfer` | `toId, reason` |
| `team_subtask` | `title`，可选 `description, acceptance` |
| `team_comment` | `text` |
| `team_schedule` | `projectId, entity, objectId, reason`。`entity` 取 `project, milestone, sprint, task`。直接调整时成对传 `start, end`，任务还能独立改 `due` 或 `sprintId`。主责执行批准结果时只加 `changeId`，不能带新值 |
| `team_progress` | `projectId, goalId, value, evidence` |
| `team_accept` | `projectId, milestoneId, doneStatusId, evidence`，完成状态从本项目查 |
| `team_request` | `projectId, reason, proposal`，可关联 `taskId`。申请本人任务改期另加 `schedule`，包含 `start, end` 这对时间、独立 `due` 或 `sprintId` 中的一项或多项 |
| `team_decide` | `projectId, changeId, decision, note`。`decision` 为 `approve` 或 `reject` |
| `team_control` | `projectId, action, reason`。`action` 为 `approve` 或 `close` |

项目、迭代和里程碑用 `YYYY-MM-DD`。任务支持同格式或 `YYYY-MM-DD HH:mm`。均使用 `team_context` 返回的团队时区。没有传入的截止时间保持原值，新增时留空。时间和数量存在歧义时先核实。

## 预览与回执

所有写操作均先返回 `state=preview`、`input`、`summary`、`warnings`、`previewId` 和有效期。实际提交只有 `team_apply`，唯一参数 `previewId`。预览有效期以返回值为准，当前为 15 分钟。一个预览只执行一次。

- `applied` 表示已提交。`replayed=true` 表示取回原回执，不能再次计数。按回执编号回读业务对象。
- `preview` 表示未见成功回执。请求结果不明时先重查回执和业务对象。若已确认未写入且原批准仍有效，才可用原号重试。
- `inactive_change` 或 `stale_change` 时回查当前任务和改期记录。已执行则不重做，失效后重新核对。
- `expired`、`stale_preview` 或权限变化时，刷新身份和对象后重新预览。不能沿用旧审批。
- `forbidden` 或 `unknown_preview` 时，不调用更宽的接口。`operation_failed` 时不要假定成功或失败。说明未确认的内容，只提供不含令牌、私有正文和个人链接的排查线索。
