/**
 * Katya Steps — browser half.
 *
 * The settings page owns local width and return preferences; the Host owns
 * transcript folding and team configuration. Tool summaries, turn statistics
 * and team status render in their session-scoped slots.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-katya-workflow',
  factory: function (require) {
    'use strict'

    var React = require('react')
    var primitives = require('@deepseek-ai/dsh-client-ui-primitives')
    var h = React.createElement

    var NS = 'katyaSteps'
    var CHAT_NS = 'ui-chat'
    var STEPS = 'steps'
    var STORAGE_KEY = 'katya-steps.mode'
    var FINAL_ONLY_KEY = 'katya-final-only.previous'
    var RETURN_KEY = 'katya-return.mode'
    var WIDTH_KEY = 'dsh.conversationWidth.level'
    var WIDTHS = {
      max: 'min(calc(100% - 32px), 1400px)',
      p75: 'min(calc(100% - 32px), max(640px, 75%), 1050px)',
      half: 'min(calc(100% - 32px), max(640px, 50%), 700px)',
      min: 'min(calc(100% - 32px), 640px)'
    }
    var RETURN_DURATION_KEY = 'katya-return.duration'
    var RETURN_DURATIONS = [400, 700, 1000, 1400, 2000]
    var OFFICIAL_MODES = ['compact', 'standard', 'detailed', 'verbose']

    var zh = {
      'mode.title': '工作步骤展示',
      'mode.description': '选择希望看到多少工具调用细节',
      'mode.compact': '简洁',
      'mode.standard': '标准',
      'mode.detailed': '详细',
      'mode.steps': '步骤摘要',
      'mode.verbose': '完全展开',
      'collapse.title': '工作步骤收起时机',
      'collapse.description': '选择何时自动收起工作步骤',
      'collapse.completion': '回答结束后',
      'collapse.nextInput': '下次有新消息时',
      'replies.title': '收起后显示的回复',
      'replies.description': '工作步骤收起后，保留哪些助手回复',
      'replies.all': '全部回复',
      'replies.final': '仅最终回答',
      'tool.code': '运行代码',
      'tool.failedUnit': '失败',
      'cat.read': '读取文件',
      'cat.image': '读取图片',
      'cat.search': '搜索',
      'cat.write': '写入文件',
      'cat.edit': '编辑文件',
      'cat.command': '运行命令',
      'cat.code': '运行代码',
      'cat.web': '网页',
      'cat.subagent': '子代理',
      'cat.tool': '工具',
      'final.title': '完成后仅显示最终回复',
      'final.description': '回答结束后收起工作步骤与中间回复；关闭后恢复此前的显示设置',
      'final.error': '显示设置保存失败，请重试',
      'final.managed': '收起规则由「完成后仅显示最终回复」控制',
      'return.title': '回答结束后滚动到',
      'return.description': '仅在对话末尾附近自动定位，手动操作可取消',
      'return.on': '开',
      'return.off': '关',
      'return.duration': '自动滚动时长',
      'return.durationDescription': '时间越长，滑动越慢；默认 1 秒',
      'return.seconds': '秒',
      'member.title': '女仆团模型',
      'member.scope': '适用于 LeaderPro 和 Katya Ultra 后续创建的成员；已有成员保持创建时的设置。',
      'member.coordinatorTitle': '协调模型',
      'member.coordinatorScope': '默认继承主会话的模型设置，可为协调成员单独指定。',
      'member.workerTitle': '工作模型',
      'member.workerScope': '沿用已保存的女仆团模型设置；创建工作成员前请选择供应商和模型。',
      'member.inherit': '继承主会话设置',
      'member.chooseModel': '请选择模型',
      'member.provider': '供应商',
      'member.model': '模型',
      'member.effort': '推理强度',
      'member.tokens': '最大输出 Token',
      'member.default': '默认（继承模型设置）',
      'member.routeDefault': '未指定（创建成员前需选择）',
      'member.tokensHelp': '留空使用模型默认值；自定义值必须为正整数。',
      'member.noEffort': '此模型未提供可选推理强度。',
      'member.loading': '正在加载设置与模型…',
      'member.catalogLoading': '正在加载模型…',
      'member.emptyCatalog': '当前没有可选模型，请先在模型设置中配置供应商。',
      'member.catalogError': '模型目录加载失败，已保存值和草稿已保留。',
      'member.unavailable': '已保存的供应商、模型或推理强度当前不可用，请重新选择或恢复默认。',
      'member.incomplete': '请选择完整的供应商和模型，或将两项均恢复默认。',
      'member.invalidTokens': '最大输出 Token 必须为正整数，或留空使用默认值。',
      'member.parametersNeedModel': '自定义参数需要先选择供应商和模型。',
      'member.configError': '设置加载失败，请重试。',
      'member.configUnavailable': '女仆团模型设置当前不可用。',
      'member.readOnly': '当前设置只读。',
      'member.conflict': '设置已在其他位置更新；草稿已保留，请恢复已保存值后重新编辑。',
      'member.limitsTitle': '女仆团限制',
      'member.limitsScope': '仅对 LeaderPro 和 Katya Ultra 生效；团队限制与两种模型设置可分别保存。',
      'member.depth': '最大成员深度',
      'member.depthHelp': '默认 1。根深度为 0，成员深度为 1；成员不能创建下级。实际取此值与 Host 上限中更严格者。',
      'member.depth0': '0 — 停止创建成员',
      'member.depth1': '1 — 根代理创建直属成员',
      'member.count': '累计成员上限',
      'member.countHelp': '默认 8。填写正安全整数，统计整棵树所有层且不含根，已结束或恢复的成员仍计数；消息复用不计数。已有成员继续运行，当前累计数达到或超过新上限时拒绝新建。',
      'member.invalidDepth': '最大成员深度只能为 0 或 1。',
      'member.invalidCount': '累计成员上限必须为正安全整数。',
      'member.saveLimits': '保存团队限制',
      'member.limitsSaved': '女仆团限制已保存。',
      'member.saveCoordinator': '保存协调模型',
      'member.saveWorker': '保存工作模型',
      'member.saving': '正在保存…',
      'member.coordinatorSaved': '协调模型设置已保存。',
      'member.workerSaved': '工作模型设置已保存。',
      'member.saveError': '设置保存失败，草稿已保留。请恢复已保存值后重试。',
      'member.reload': '重新加载模型',
      'member.retryConfig': '重试加载设置',
      'member.reset': '恢复已保存值',
      'member.missing': '当前不可用：',
      'width.title': '对话宽度',
      'width.description': '固定正文和输入框的宽度，随窄窗口收缩',
      'width.max': '最大',
      'width.p75': '75%',
      'width.half': '一半',
      'width.min': '最小',
      'member.routing': '任务分工',
      'member.strict': '严格分工',
      'member.smart': '智能分工',
      'member.routingHelp': '严格模式先派协调成员；智能模式可把简单任务直接交给工作成员。',
      'return.prompt': '本轮问题',
      'return.answer': '最终回复开头',
      'stats.outer': '工具',
      'stats.children': '子调用',
      'stats.failed': '失败',
      'stats.duration': '本轮耗时',
      'dispatch.title': '女仆派发',
      'dispatch.open': '进入子会话',
      'dispatch.model': '最近使用',
      'dispatch.next': '待使用',
      'dispatch.noModel': '暂无模型记录',
      'dispatch.noTask': '暂无任务摘要',
      'team.title': '女仆团状态',
      'team.running': '执行中',
      'team.idle': '空闲',
      'team.ended': '上轮已完成',
      'team.unknown': '状态待更新',
      'page.heading': 'Katya 工作台',
      'page.subtitle': '调整对话显示，配置女仆团的模型与分工。',
      'page.display': '对话显示',
      'page.immediate': '即时生效',
      'page.independent': '分组保存',
      'page.draft': '未保存',
      'page.title': 'Katya'
    }

    var en = {
      'mode.title': 'Work details',
      'mode.description': 'Choose how much detail to show for tool calls',
      'mode.compact': 'Compact',
      'mode.standard': 'Standard',
      'mode.detailed': 'Detailed',
      'mode.steps': 'Step summary',
      'mode.verbose': 'Verbose',
      'collapse.title': 'When to Collapse Work Details',
      'collapse.description': 'Choose when to automatically collapse work details',
      'collapse.completion': 'On completion',
      'collapse.nextInput': 'On next message',
      'replies.title': 'Replies After Collapse',
      'replies.description': 'Choose which assistant replies stay visible when work details collapse',
      'replies.all': 'All replies',
      'replies.final': 'Final answer only',
      'tool.code': 'Run code',
      'tool.failedUnit': 'failed',
      'cat.read': 'read',
      'cat.image': 'read image',
      'cat.search': 'search',
      'cat.write': 'write',
      'cat.edit': 'edit',
      'cat.command': 'command',
      'cat.code': 'code',
      'cat.web': 'web',
      'cat.subagent': 'subagent',
      'cat.tool': 'tool',
      'final.title': 'Show only the final reply on completion',
      'final.description': 'Collapse work details and intermediate replies when the answer ends; turning this off restores the previous display settings',
      'final.error': 'Could not save display settings. Please try again.',
      'final.managed': 'Collapse rules are controlled by “Show only the final reply on completion”',
      'return.title': 'Scroll after the answer ends',
      'return.description': 'Scroll only near the end of the conversation. Interact to cancel.',
      'return.on': 'On',
      'return.off': 'Off',
      'return.duration': 'Automatic scroll duration',
      'return.durationDescription': 'Longer durations scroll more slowly; default: 1 second',
      'return.seconds': 's',
      'member.title': 'Maid team model',
      'member.scope': 'Applies to new members created in LeaderPro or Katya Ultra. Existing members retain their creation settings.',
      'member.coordinatorTitle': 'Coordinator model',
      'member.coordinatorScope': 'Inherits the main conversation’s model settings by default. Choose a separate model to override them for coordinators.',
      'member.workerTitle': 'Worker model',
      'member.workerScope': 'Uses the saved maid team model settings. Choose a provider and model before creating workers.',
      'member.inherit': 'Inherit main conversation settings',
      'member.chooseModel': 'Choose a model',
      'member.provider': 'Provider',
      'member.model': 'Model',
      'member.effort': 'Reasoning effort',
      'member.tokens': 'Maximum output tokens',
      'member.default': 'Default (use model settings)',
      'member.routeDefault': 'Not configured (choose before creating members)',
      'member.tokensHelp': 'Leave blank for the model default, or enter a positive integer.',
      'member.noEffort': 'This model advertises no selectable reasoning efforts.',
      'member.loading': 'Loading settings and models…',
      'member.catalogLoading': 'Loading models…',
      'member.emptyCatalog': 'No models are available. Configure a provider in Models settings first.',
      'member.catalogError': 'Could not load the model catalog. Saved values and the draft have been preserved.',
      'member.unavailable': 'The saved provider, model, or reasoning effort is currently unavailable. Choose an available value or restore defaults.',
      'member.incomplete': 'Choose both a provider and a model, or restore both to defaults.',
      'member.invalidTokens': 'Maximum output tokens must be a positive integer, or blank for the default.',
      'member.parametersNeedModel': 'Choose a provider and model before customizing parameters.',
      'member.configError': 'Could not load settings. Please retry.',
      'member.configUnavailable': 'Maid team model settings are currently unavailable.',
      'member.readOnly': 'These settings are read-only.',
      'member.conflict': 'Settings changed elsewhere. The draft has been preserved; restore saved values before editing again.',
      'member.limitsTitle': 'Maid team limits',
      'member.limitsScope': 'Applies only to LeaderPro and Katya Ultra. Save team limits separately from either model setting.',
      'member.depth': 'Maximum member depth',
      'member.depthHelp': 'Default 1. The root is depth 0 and members are depth 1; members cannot create children. The stricter of this value and the Host limit applies.',
      'member.depth0': '0 — Stop member creation',
      'member.depth1': '1 — Root creates direct members',
      'member.count': 'Cumulative member limit',
      'member.countHelp': 'Default 8. Enter a positive safe integer. Counts all levels of the whole tree except the root, including finished and restored members; messaging existing members adds no count. Existing members continue; creation is rejected once the current count meets or exceeds the new limit.',
      'member.invalidDepth': 'Maximum member depth must be 0 or 1.',
      'member.invalidCount': 'Cumulative member limit must be a positive safe integer.',
      'member.saveLimits': 'Save team limits',
      'member.limitsSaved': 'Maid team limits saved.',
      'member.saveCoordinator': 'Save coordinator model',
      'member.saveWorker': 'Save worker model',
      'member.saving': 'Saving…',
      'member.coordinatorSaved': 'Coordinator model settings saved.',
      'member.workerSaved': 'Worker model settings saved.',
      'member.saveError': 'Could not save settings. The draft has been preserved. Restore saved values and retry.',
      'member.reload': 'Reload models',
      'member.retryConfig': 'Retry loading settings',
      'member.reset': 'Restore saved values',
      'member.missing': 'Currently unavailable: ',
      'width.title': 'Conversation width',
      'width.description': 'Pin the conversation and composer width, adapting to narrow windows',
      'width.max': 'Maximum',
      'width.p75': '75%',
      'width.half': 'Half',
      'width.min': 'Minimum',
      'member.routing': 'Task routing',
      'member.strict': 'Strict',
      'member.smart': 'Smart',
      'member.routingHelp': 'Strict starts with a coordinator. Smart can assign simple work directly to a worker.',
      'return.prompt': 'Question',
      'return.answer': 'Start of final reply',
      'stats.outer': 'Tools',
      'stats.children': 'Subcalls',
      'stats.failed': 'Failed',
      'stats.duration': 'Turn time',
      'dispatch.title': 'Maid dispatch',
      'dispatch.open': 'Open conversation',
      'dispatch.model': 'Last used',
      'dispatch.next': 'Next model',
      'dispatch.noModel': 'No model recorded',
      'dispatch.noTask': 'No task summary',
      'team.title': 'Team status',
      'team.running': 'Running',
      'team.idle': 'Idle',
      'team.ended': 'Last turn completed',
      'team.unknown': 'Status pending',
      'page.heading': 'Katya Workspace',
      'page.subtitle': 'Customize conversations, team models and task routing.',
      'page.display': 'Conversation display',
      'page.immediate': 'Applies immediately',
      'page.independent': 'Save separately',
      'page.draft': 'Unsaved',
      'page.title': 'Katya'
    }

    var CSS = [
      '.ks-stats { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.6; }',
      '.ks-stats { padding: 4px 0; font-variant-numeric: tabular-nums; }',
      '.ks-dispatches { container: dispatch / inline-size; width: 100%; min-width: 0; padding: 6px 0 3px; }',
      '.ks-dispatch-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }',
      '.ks-dispatch { --kd-ink: var(--dsw-alias-label-primary); --kd-muted: var(--dsw-alias-label-secondary); --kd-accent: var(--dsw-alias-brand-primary); --kd-tone: color-mix(in srgb, var(--kd-accent) 70%, var(--kd-ink)); --kd-state: var(--dsw-alias-state-idle-primary); position: relative; isolation: isolate; overflow: hidden; display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; align-items: center; gap: 3px 9px; width: 100%; min-width: 0; padding: 8px 12px; box-sizing: border-box; border: 1px solid color-mix(in srgb, var(--kd-accent) 22%, var(--dsw-alias-border-l1)); border-radius: 11px; background: radial-gradient(ellipse at 98% 0%, color-mix(in srgb, var(--kd-accent) 12%, transparent), transparent 66%), var(--dsw-alias-bg-layer-1); color: var(--kd-ink); text-align: start; font: inherit; line-height: 1.5; cursor: pointer; }',
      '.ks-dispatch[data-state=running] { --kd-state: var(--kd-accent); }',
      '.ks-dispatch[data-state=ended] { --kd-state: var(--dsw-alias-state-success-primary); }',
      '.ks-flight { position: absolute; z-index: -1; right: -14px; top: -3px; width: 112px; color: var(--kd-accent); opacity: .18; pointer-events: none; }',
      '.ks-dispatch-top { display: contents; }',
      '.ks-maid-badge { grid-row: 1 / 3; color: var(--kd-tone); }',
      '.ks-dispatch-id { display: flex; align-items: baseline; flex-wrap: wrap; gap: 1px 8px; min-width: 0; }',
      '.ks-dispatch-kicker { color: var(--kd-tone); font-size: 11px; font-weight: 600; letter-spacing: .03em; font-variant-numeric: tabular-nums; }',
      '.ks-dispatch-id strong { font-size: 14px; font-weight: 650; line-height: 1.35; overflow-wrap: anywhere; }',
      '.ks-dispatch-state { justify-self: end; display: inline-flex; align-items: center; gap: 6px; padding: 1px 7px; border-radius: 99px; color: var(--kd-ink); background: var(--dsw-alias-bg-layer-1); border: 1px solid color-mix(in srgb, var(--kd-state) 30%, transparent); font-size: 11px; }',
      '.ks-dispatch-state::before { content: ""; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--kd-state); box-shadow: 0 0 0 3px color-mix(in srgb, var(--kd-state) 12%, transparent); }',
      '.ks-dispatch-task { font-size: 13px; font-weight: 400; overflow-wrap: anywhere; white-space: normal; }',
      '.ks-dispatch-foot { grid-column: 2 / -1; display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--kd-muted); font-size: 11px; }',
      '.ks-dispatch-foot > svg { flex: none; width: 13px; height: 13px; }',
      '.ks-route { min-width: 0; overflow-wrap: anywhere; font-size: 11px; font-family: ui-monospace, monospace; }',
      '.ks-open { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; padding-left: 4px; white-space: nowrap; color: var(--kd-tone); font-weight: 500; }',
      '.ks-dispatch:focus-visible { outline: 2px solid var(--kd-accent); outline-offset: 2px; }',
      '@media (hover: hover) { .ks-dispatch:hover { border-color: var(--kd-accent); box-shadow: 0 4px 14px color-mix(in srgb, var(--kd-accent) 12%, transparent); } }',
      '@media (prefers-reduced-motion: no-preference) { .ks-dispatch { transition: border-color .18s, box-shadow .18s; } .ks-open svg { transition: transform .18s; } .ks-dispatch:hover .ks-open svg { transform: translate(1px,-1px); } }',
      '@container dispatch (max-width: 359px) { .ks-dispatch { padding: 7px 9px; column-gap: 6px; } .ks-dispatch-foot { grid-column: 1 / -1; flex-wrap: wrap; } .ks-maid-badge { grid-row: 1; } .ks-route { flex: 1 1 55%; } }',
      '.ks-team { min-width: 0; font-size: 12px; font-weight: 400; line-height: 17px; color: var(--dsw-alias-label-secondary); }',
      '.ks-team-row { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; align-items: center; column-gap: 7px; padding: 7px 0; }',
      '.ks-team-row:first-child { padding-top: 3px; }',
      '.ks-team-row:last-child { padding-bottom: 2px; }',
      '.ks-team-row + .ks-team-row { border-top: 1px solid var(--dsw-alias-border-l1); }',
      '.ks-team-name, .ks-team-task { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }',
      '.ks-team-name { color: var(--dsw-alias-label-primary); font-weight: 500; line-height: 18px; }',
      '.ks-team-task { grid-column: 2 / -1; margin-top: 1px; }',
      '.ks-team-icon { display: grid; place-items: center; width: 14px; height: 18px; }',
      '.ks-team-icon[data-state=ended] { color: var(--dsw-alias-state-success-primary); }',
      '.ks-team-icon[data-state=running], .ks-team-active { color: var(--dsw-alias-brand-primary); }',
      '.ks-team-active { font-size: 11px; white-space: nowrap; }',
      '.ks-root { display: block; }',
      '.ks-row { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; margin: 0 -4px; padding: 0 4px; border: 0; border-radius: 6px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; line-height: 24px; }',
      '.ks-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, .08)); }',
      '.ks-lead { flex: none; display: inline-flex; align-items: center; color: var(--dsw-alias-label-tertiary); }',
      '.ks-title { flex: none; font-size: var(--dsh-content-font-size-secondary, 13px); color: var(--dsw-alias-label-primary); }',
      '.ks-sep { flex: none; width: 2px; height: 2px; border-radius: 1px; background: var(--dsw-alias-label-caption); }',
      '.ks-summary { flex: 1 1 14em; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--dsh-content-font-size-secondary, 13px); color: var(--dsw-alias-label-secondary); animation: ks-fade-in 140ms ease-out; }',
      '@keyframes ks-fade-in { from { opacity: 0; } to { opacity: 1; } }',
      '.ks-count { flex: 0 4 auto; min-width: 0; max-width: 36%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }',
      '.ks-dur { flex: none; }',
      '.ks-count, .ks-dur { font-size: 11px; color: var(--dsw-alias-label-tertiary); }',
      '.ks-state { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); }',
      '.ks-state[data-state="running"] { background: var(--dsw-alias-state-business-primary, #4176e6); animation: ks-pulse 1.4s ease-in-out infinite; }',
      '.ks-state[data-state="error"] { background: var(--dsw-alias-state-error-primary, #d9534f); }',
      '.ks-failed { flex: none; font-size: 11px; color: var(--dsw-alias-state-error-primary, #d9534f); }',
      '@keyframes ks-pulse { 0%, 100% { opacity: 1 } 50% { opacity: .35 } }',
      '.ks-chev { flex: none; display: inline-flex; align-items: center; color: var(--dsw-alias-label-tertiary); transition: transform .15s ease; transform: rotate(-90deg); }',
      '.ks-chev[data-open], .ks-root[data-ks-state="running"] .ks-chev { transform: rotate(0deg); }',
      '.ks-body { margin: 2px 0 6px 20px; }',
      '.ks-code, .ks-output { margin: 4px 0; padding: 6px 8px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, .08)); font-family: var(--ds-font-family-code, monospace); font-size: 12px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; height: 120px; max-height: 120px; overflow: auto; }',
      '.ks-output[data-error] { color: var(--dsw-alias-state-error-primary, #d9534f); }',
      '.ks-pref { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; }',
      '.ks-pref-text { min-width: 0; }',
      '.ks-pref-title { font-size: 13px; color: var(--dsw-alias-label-primary); }',
      '.ks-pref-desc { margin-top: 2px; font-size: 12px; color: var(--dsw-alias-label-tertiary); }',
      '.ks-selector { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border: 1px solid var(--dsw-alias-line-secondary, rgba(127, 127, 127, .24)); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }',
      // The general-settings step rows mirror the shell's chat preference row.
      // The modifier keeps every rule off the Katya page's own preference rows.
      '.ks-pref-native { gap: 8px; padding: 16px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2); }',
      '.ks-pref-native .ks-pref-text { flex: 1; display: flex; flex-direction: column; gap: 4px; padding-right: 48px; }',
      '.ks-pref-native .ks-pref-title { font-size: 14px; font-weight: 400; line-height: 22px; }',
      '.ks-pref-native .ks-pref-desc { margin-top: 0; font-weight: 400; line-height: 18px; }',
      '.ks-pref-native .ks-selector { gap: 12px; height: 36px; padding: 0 14px; border: none; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-module-platform); font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }',
      '.ks-pref-native .ks-pref-chevron { flex: none; }',
      '.ks-pref-native .ks-selector:disabled { cursor: default; }',
      '@media (hover: hover) { .ks-pref-native .ks-selector:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); } }',
      '@media (max-width: 767px) { html:not([data-windows-titlebar]):not([data-platform="darwin"]) .ks-pref-native .ks-pref-text { padding-right: 16px; } }'
    ].concat([
      '.ks-member-error { color: var(--dsw-alias-state-error-primary); margin-top: 8px; font-size: 12px; }',
      '.ks-section { --ks-accent: var(--dsw-alias-brand-primary); --ks-ink: var(--dsw-alias-label-primary); --ks-muted: var(--dsw-alias-label-secondary); --ks-line: var(--dsw-alias-border-l1); --ks-paper: var(--dsw-alias-bg-layer-1); --ks-wash: color-mix(in srgb, var(--ks-accent) 9%, transparent); container: katya / inline-size; width: 100%; min-width: 0; max-width: 1000px; margin: 0 auto; padding: 4px 0 24px; color: var(--ks-ink); font-size: 14px; line-height: 1.55; overflow-wrap: anywhere; }',
      '.ks-section, .ks-section * { box-sizing: border-box; }',
      '.ks-section :is(h2,h3,h4,p) { margin: 0; color: inherit; }',
      '.ks-hero { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 8px 0 24px; margin-bottom: 16px; overflow: hidden; border-radius: 18px; border: 1px solid color-mix(in srgb, var(--ks-accent) 18%, var(--ks-line)); background: radial-gradient(ellipse at 87% 110%, color-mix(in srgb, var(--ks-accent) 17%, transparent), transparent 65%), linear-gradient(110deg, var(--ks-wash), transparent), var(--ks-paper); }',
      '.ks-hero > div { padding: 20px 0; }',
      '.ks-hero h2 { font-size: 24px; font-weight: 650; line-height: 1.3; letter-spacing: -.025em; }',
      '.ks-hero p { color: var(--ks-muted); margin-top: 6px; font-size: 13px; }',
      '.ks-orbit { display: block; flex: none; width: min(40%, 280px); color: var(--ks-accent); }',
      '.ks-card { min-width: 0; border-radius: 16px; padding: 18px 20px; background: var(--ks-paper); border: 1px solid var(--ks-line); }',
      '.ks-heading, .ks-model h4 { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }',
      '.ks-heading h3, .ks-model h4 { font-size: 16px; font-weight: 600; line-height: 24px; }',
      '.ks-emblem { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 10px; color: var(--ks-accent); background: var(--ks-wash); }',
      '.ks-note, .ks-draft { font-size: 12px; font-weight: 500; line-height: 18px; border-radius: 6px; padding: 2px 7px; background: var(--dsw-alias-bg-layer-2); color: var(--ks-muted); }',
      '.ks-display .ks-note { background: var(--ks-wash); color: color-mix(in srgb, var(--ks-accent) 65%, var(--ks-ink)); }',
      '.ks-display { padding-bottom: 4px; }',
      '.ks-display .ks-heading { margin-bottom: 4px; }',
      '.ks-display .ks-pref { margin: 0; padding: 14px 0; }',
      '.ks-display .ks-pref + .ks-pref { border-top: 1px solid var(--ks-line); }',
      '.ks-display .ks-pref-title { font-size: 14px; font-weight: 500; }',
      '.ks-section .ks-pref-desc { color: var(--ks-muted); font-size: 12px; line-height: 1.6; margin-top: 3px; }',
      '.ks-display .ks-selector { flex: none; justify-content: space-between; min-width: 120px; gap: 12px; font-size: 13px; color: var(--ks-ink); background: var(--dsw-alias-bg-layer-2); border: 1px solid transparent; padding: 7px 12px; }',
      '.ks-member { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; margin-top: 24px; }',
      '.ks-member .ks-heading + .ks-pref-desc { margin: 6px 0 0; }',
      '.ks-models { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }',
      '.ks-model { display: flex; flex-direction: column; }',
      '.ks-model h4 { font-size: 15px; }',
      '.ks-model h4 svg { color: var(--ks-accent); }',
      '.ks-model > .ks-pref-desc { min-height: 3.2em; }',
      '.ks-draft, .ks-limits .ks-note { margin-left: auto; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--ks-ink)); }',
      '.ks-member-fields { display: grid; gap: 12px; margin: 16px 0; }',
      '.ks-member-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; font-size: 13px; font-weight: 500; }',
      '.ks-member-field .ks-pref-desc { margin: 0; font-weight: 400; }',
      '.ks-member :is(select, input, button) { min-width: 0; min-height: 36px; padding: 7px 10px; font: inherit; font-size: 13px; border: 1px solid var(--ks-line); border-radius: 9px; background: var(--dsw-alias-bg-base); color: var(--ks-ink); }',
      '.ks-member :is(select, input) { width: 100%; text-overflow: ellipsis; font-weight: 400; }',
      '.ks-member option { background: var(--ks-paper); color: var(--ks-ink); }',
      '.ks-member input::placeholder { color: var(--ks-muted); }',
      '.ks-member button, .ks-member select { cursor: pointer; }',
      '.ks-member button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-weight: 500; background: transparent; }',
      '.ks-member .ks-reload { margin-left: auto; border-color: transparent; font-size: 12px; color: var(--ks-muted); }',
      '.ks-reload svg { width: 15px; height: 15px; }',
      '.ks-member-actions { display: flex; flex-wrap: wrap; gap: 8px; border-top: 1px solid var(--ks-line); padding-top: 14px; margin-top: auto; }',
      '.ks-member-actions button:first-child { background: var(--ks-wash); border-color: transparent; color: color-mix(in srgb, var(--ks-accent) 65%, var(--ks-ink)); }',
      '.ks-member-actions button:first-child:enabled { border-color: var(--ks-accent); }',
      '.ks-section :is(button, select, input):disabled { opacity: .58; cursor: default; }',
      '.ks-section :is(button, select, input):enabled:hover { border-color: var(--ks-accent); }',
      '.ks-section :is(button, select, input):focus-visible { outline: 2px solid var(--ks-accent); outline-offset: 2px; }',
      '.ks-member [aria-invalid=true] { border-color: var(--dsw-alias-state-error-primary); }',
      '.ks-saved, .ks-section .ks-member-error { padding: 8px 10px; margin: 8px 0; font-size: 12px; border-radius: 8px; color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, currentColor 8%, transparent); }',
      '.ks-section .ks-member-error { color: var(--dsw-alias-state-error-primary); }',
      '.ks-limits .ks-member-field { display: grid; grid-template-columns: minmax(0, 1fr) minmax(180px, 35%); column-gap: 20px; align-items: center; }',
      '.ks-limits .ks-member-field > :is(input,select) { grid-area: 1 / 2 / 3 / 3; }',
      '.ks-limits .ks-member-field + .ks-member-field { padding-top: 12px; border-top: 1px solid var(--ks-line); }',
      '@container katya (max-width: 660px) { .ks-models { grid-template-columns: minmax(0, 1fr); } .ks-model > .ks-pref-desc { min-height: 0; } .ks-hero { padding-left: 18px; } .ks-hero h2 { font-size: 21px; } }',
      '@container katya (min-width: 490px) and (max-width: 660px) { .ks-model .ks-member-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      '@container katya (max-width: 489px) { .ks-card { padding: 14px; } .ks-display { padding-bottom: 0; } .ks-display .ks-pref { flex-direction: column; align-items: stretch; gap: 8px; } .ks-display .ks-selector { width: 100%; } .ks-limits .ks-member-field { display: flex; align-items: stretch; } .ks-hero p { font-size: 12px; } .ks-orbit { width: 35%; } .ks-member .ks-reload { margin-left: 0; } }',
      '@container katya (max-width: 320px) { .ks-orbit { display: none; } .ks-member-actions button { flex: 1 1 100%; } }'
    ]).join('\n')

    function trimTo(text, limit) {
      var value = String(text == null ? '' : text).trim()
      return value.length > limit ? value.slice(0, limit - 1).trimEnd() + '…' : value
    }

    function readArg(args, key, limit) {
      if (!args) return ''
      try {
        if (typeof args.has === 'function' && !args.has(key)) return ''
        if (typeof args.textPrefix === 'function') {
          var prefix = args.textPrefix(key, limit)
          if (typeof prefix === 'string' && prefix !== '') return trimTo(prefix, limit)
        }
        var value = typeof args.value === 'function' ? args.value(key) : undefined
        if (typeof value === 'string') return trimTo(value, limit)
      } catch (error) {
        return ''
      }
      return ''
    }

    // Whether a string field has finished arriving. A host without the check keeps
    // the previous behaviour, since every other reader tolerates a growing value.
    function argComplete(args, key) {
      if (!args || typeof args.complete !== 'function') return true
      try {
        return args.complete(key) === true
      } catch (error) {
        return true
      }
    }

    function contentText(content, limit) {
      if (!Array.isArray(content)) return ''
      var parts = []
      for (var index = 0; index < content.length; index += 1) {
        var item = content[index]
        if (item && typeof item.text === 'string' && item.text.trim() !== '') parts.push(item.text)
      }
      return trimTo(parts.join('\n'), limit)
    }

    function normalizeView(value) {
      if (value === 'normal' || value === 'expanded') return 'detailed'
      for (var index = 0; index < OFFICIAL_MODES.length; index += 1) {
        if (OFFICIAL_MODES[index] === value) return value
      }
      return 'detailed'
    }

    var CATEGORY_BY_NAME = {
      read: 'cat.read',
      read_image: 'cat.image',
      grep: 'cat.search',
      glob: 'cat.search',
      write: 'cat.write',
      edit: 'cat.edit',
      apply_patch: 'cat.edit',
      bash: 'cat.command',
      pwsh: 'cat.command',
      exec_command: 'cat.command',
      write_stdin: 'cat.command',
      run_code: 'cat.code',
      web_search: 'cat.web',
      web_fetch: 'cat.web',
      subagent: 'cat.subagent'
    }

    function categoryOf(name) {
      if (typeof name !== 'string' || name === '') return 'cat.tool'
      var direct = CATEGORY_BY_NAME[name]
      if (direct !== undefined) return direct
      if (name.indexOf('terminal_') === 0) return 'cat.command'
      if (name.indexOf('subagent_') === 0) return 'cat.subagent'
      if (name.slice(-8) === '_inspect') return 'cat.search'
      return 'cat.tool'
    }

    function summarizeSubCalls(subCalls, t) {
      var groups = []
      var indexByKey = {}
      for (var index = 0; index < subCalls.length; index += 1) {
        var child = subCalls[index]
        var key = categoryOf(child && child.name ? child.name : '')
        if (indexByKey[key] === undefined) {
          indexByKey[key] = groups.length
          groups.push({ key: key, count: 0, order: index })
        }
        groups[indexByKey[key]].count += 1
      }
      groups.sort(function (left, right) {
        return right.count - left.count || left.order - right.order
      })
      var parts = []
      for (var part = 0; part < groups.length && part < 4; part += 1) {
        parts.push(t(groups[part].key) + ' ' + groups[part].count)
      }
      return parts.join(' · ')
    }

    function prefersReducedMotion() {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch (error) {
        return false
      }
    }

    function hasRunningAnimation(element) {
      return typeof element.getAnimations === 'function' && element.getAnimations().length > 0
    }

    function clearRevealStyles(element) {
      element.style.height = ''
      element.style.overflow = ''
      element.style.willChange = ''
    }

    function reveal(element, shown) {
      if (typeof element.animate !== 'function' || prefersReducedMotion()) {
        element.style.display = shown ? '' : 'none'
        return
      }
      if (hasRunningAnimation(element)) {
        element.getAnimations().forEach(function (animation) { animation.cancel() })
      }
      clearRevealStyles(element)
      element.style.display = ''
      var from = shown ? 0 : element.getBoundingClientRect().height
      var to = shown ? element.scrollHeight : 0
      if (Math.abs(to - from) < 2) {
        element.style.display = shown ? '' : 'none'
        return
      }
      element.style.overflow = 'hidden'
      element.style.willChange = 'height'
      element.style.height = from + 'px'
      var animation = element.animate(
        [{ height: from + 'px' }, { height: to + 'px' }],
        {
          duration: shown ? 200 : 280,
          easing: shown ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'cubic-bezier(0.4, 0, 0.2, 1)'
        }
      )
      animation.onfinish = function () {
        clearRevealStyles(element)
        element.style.display = shown ? '' : 'none'
      }
    }

    var SCRAMBLE_GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=<>/?的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质子'

    function scrambleText(value) {
      var text = String(value == null ? '' : value)
      var result = ''
      for (var index = 0; index < text.length; index += 1) {
        var char = text.charAt(index)
        result += char === ' ' ? char : SCRAMBLE_GLYPHS.charAt(Math.floor(Math.random() * SCRAMBLE_GLYPHS.length))
      }
      return result
    }

    function ScrambleText(props) {
      var target = props.text
      var state = React.useState(function () {
        return prefersReducedMotion()
          ? { text: target, blur: 0 }
          : { text: scrambleText(target), blur: 3 }
      })
      var frame = state[0]
      var setFrame = state[1]
      var settled = React.useRef(false)

      React.useEffect(function () {
        if (prefersReducedMotion() || settled.current) {
          setFrame({ text: target, blur: 0 })
          return
        }
        var startedAt = Date.now()
        var timer = setInterval(function () {
          var progress = Math.min(1, (Date.now() - startedAt) / 620)
          if (progress >= 1) {
            settled.current = true
            clearInterval(timer)
            setFrame({ text: target, blur: 0 })
            return
          }
          var revealed = Math.floor(target.length * progress)
          setFrame({
            text: target.slice(0, revealed) + scrambleText(target.slice(revealed)),
            blur: Math.max(0, 3 * (1 - progress))
          })
        }, 40)
        return function () { clearInterval(timer) }
      }, [target])

      return h('span', {
        className: props.className, title: target,
        style: frame.blur > 0.05 ? { filter: 'blur(' + frame.blur.toFixed(2) + 'px)' } : undefined
      }, frame.text)
    }

    function readFlag() {
      try {
        return window.localStorage.getItem(STORAGE_KEY) === STEPS ? STEPS : 'official'
      } catch (error) {
        return 'official'
      }
    }

    var listeners = new Set()
    var flag = readFlag()
    var stepMode = {
      getSnapshot: function () { return flag },
      subscribe: function (listener) {
        listeners.add(listener)
        return function () { listeners.delete(listener) }
      }
    }

    function setFlag(next) {
      if (next === flag) return
      flag = next
      listeners.forEach(function (listener) { listener() })
    }

    var RUNNING_SELECTOR = '[data-chat-running]'
    var SCROLL_SELECTOR = '[data-conversation-scroll]'
    var PROMPT_SELECTOR = '[data-chat-turn][data-chat-flow-kind="user"], [data-chat-turn][data-chat-flow-kind="steering"], [data-chat-turn][data-chat-flow-kind="question-reply"]'
    var TAIL_SLACK = 120
    var PROMPT_INSET = 12
    var QUIET_STEP = 100
    var QUIET_DURATION = 300
    var QUIET_CAP = 1600
    var DEFAULT_GLIDE_DURATION = 1000

    function readReturnMode() {
      try {
        var saved = window.localStorage.getItem(RETURN_KEY)
        return saved === 'off' || saved === 'answer' ? saved : 'on'
      } catch (error) {
        return 'on'
      }
    }

    var returnListeners = new Set()
    var returnValue = readReturnMode()
    var returnMode = {
      getSnapshot: function () { return returnValue },
      subscribe: function (listener) {
        returnListeners.add(listener)
        return function () { returnListeners.delete(listener) }
      }
    }

    function setReturnMode(next) {
      var value = next === 'off' || next === 'answer' ? next : 'on'
      if (value === returnValue) return
      returnValue = value
      try {
        window.localStorage.setItem(RETURN_KEY, value)
      } catch (error) {
        // The choice still holds for this page when it cannot be stored.
      }
      returnListeners.forEach(function (listener) { listener() })
    }

    function readReturnDuration() {
      try {
        var value = Number(window.localStorage.getItem(RETURN_DURATION_KEY))
        if (RETURN_DURATIONS.indexOf(value) !== -1) return value
      } catch (error) {
        // Use the default when browser storage is unavailable.
      }
      return DEFAULT_GLIDE_DURATION
    }

    var durationListeners = new Set()
    var returnDurationValue = readReturnDuration()
    var returnDuration = {
      getSnapshot: function () { return returnDurationValue },
      subscribe: function (listener) {
        durationListeners.add(listener)
        return function () { durationListeners.delete(listener) }
      }
    }

    function setReturnDuration(next) {
      var value = Number(next)
      if (RETURN_DURATIONS.indexOf(value) === -1 || value === returnDurationValue) return
      returnDurationValue = value
      try {
        window.localStorage.setItem(RETURN_DURATION_KEY, String(value))
      } catch (error) {
        // The choice still holds for this page when it cannot be stored.
      }
      durationListeners.forEach(function (listener) { listener() })
    }

    function readWidth() {
      try {
        var saved = window.localStorage.getItem(WIDTH_KEY)
        if (Object.hasOwn(WIDTHS, saved)) return saved
      } catch (error) {
        // Local preferences may be disabled in this browser.
      }
      return 'half'
    }

    var widthLevel = readWidth()
    var widthListeners = new Set()
    var width = {
      getSnapshot: function () { return widthLevel },
      subscribe: function (listener) {
        widthListeners.add(listener)
        return function () { widthListeners.delete(listener) }
      }
    }
    function setWidth(next) {
      if (!Object.hasOwn(WIDTHS, next) || widthLevel === next) return
      widthLevel = next
      try { window.localStorage.setItem(WIDTH_KEY, next) } catch (error) { /* Session only. */ }
      widthListeners.forEach(function (listener) { listener() })
    }

    function ConversationWidth(props) {
      var t = props.translate
      var value = props.useWidth(function (level) { return level })
      return h(Preference, {
        title: t('width.title'), description: t('width.description'),
        value: value, selectedLabel: t('width.' + value),
        options: Object.keys(WIDTHS).map(function (id) { return { id: id, label: t('width.' + id) } }),
        onSelect: setWidth
      })
    }

    function readFinalOnlyPrevious() {
      try {
        var value = JSON.parse(window.localStorage.getItem(FINAL_ONLY_KEY))
        if (value && Array.isArray(value) && value.length === 3 && value.every(function (op, index) {
          return op && (op.op === 'set' || op.op === 'unset') && Array.isArray(op.path) &&
            op.path.length === 1 && op.path[0] === ['transcriptView', 'collapseTiming', 'foldedReplies'][index]
        })) return value
      } catch (error) {
        // A missing or invalid saved preference leaves the optional mode off.
      }
      return null
    }

    var finalOnlySnapshot = { previous: readFinalOnlyPrevious(), busy: false, error: false }
    var finalOnlyListeners = new Set()
    var finalOnly = {
      getSnapshot: function () { return finalOnlySnapshot },
      subscribe: function (listener) {
        finalOnlyListeners.add(listener)
        return function () { finalOnlyListeners.delete(listener) }
      }
    }
    function publishFinalOnly(previous, busy, error) {
      finalOnlySnapshot = { previous: previous, busy: busy, error: error }
      finalOnlyListeners.forEach(function (listener) { listener() })
    }

    function installReturnToPrompt() {
      if (typeof window === 'undefined' || typeof MutationObserver !== 'function') return undefined

      var unwatch = null
      function syncMode() {
        if (unwatch !== null) unwatch()
        unwatch = returnValue === 'off' ? null : watchReturnToPrompt()
      }
      var unsubscribe = returnMode.subscribe(syncMode)
      syncMode()
      return function () {
        unsubscribe()
        if (unwatch !== null) unwatch()
      }
    }

    function watchReturnToPrompt() {
      var watching = false
      var activeBox = null
      var activePrompt = null
      var activeTail = false
      var probeFrame = null
      var sawRemoval = false
      var cancelReturn = null
      var disposed = false

      function cancel() {
        if (cancelReturn !== null) cancelReturn()
      }

      function schedule(records) {
        sawRemoval = seenRemoval(records) || sawRemoval
        if (probeFrame !== null) return
        probeFrame = requestAnimationFrame(function () {
          probeFrame = null
          var removed = sawRemoval
          sawRemoval = false
          probe(removed)
        })
      }

      function seenRemoval(records) {
        for (var index = 0; index < records.length; index += 1) {
          var removed = records[index].removedNodes
          for (var child = 0; child < removed.length; child += 1) {
            var node = removed[child]
            if (node.nodeType !== 1) continue
            if (node.matches(RUNNING_SELECTOR) || node.querySelector(RUNNING_SELECTOR) !== null) return true
          }
        }
        return false
      }

      function lastPrompt(box) {
        var nodes = box.querySelectorAll(PROMPT_SELECTOR)
        var best = null
        var bestTurn = -1
        for (var index = 0; index < nodes.length; index += 1) {
          var turn = Number(nodes[index].getAttribute('data-chat-turn'))
          if (!isFinite(turn)) continue
          if (best === null || turn >= bestTurn) {
            best = nodes[index]
            bestTurn = turn
          }
        }
        return best
      }

      function answerFor(box, prompt) {
        var turn = prompt.getAttribute('data-chat-turn')
        var marker = box.querySelector('[data-ks-turn="' + Number(turn) + '"][data-ks-answer]')
        if (!marker) return null
        var key = marker.getAttribute('data-ks-answer')
        var nodes = box.querySelectorAll('[data-chat-flow-kind="assistant-step"][data-chat-turn="' + Number(turn) + '"]')
        for (var i = nodes.length - 1; i >= 0; i -= 1) {
          if (nodes[i].getAttribute('data-chat-node-key') === key &&
            nodes[i].getAttribute('data-chat-group-part') !== 'reasoning' && nodes[i].getClientRects().length) return nodes[i]
        }
        return null
      }

      function returnToPrompt(box, prompt, followedBeforeFold) {
        cancel()
        if (returnValue === 'off' || box === null || prompt === null) return
        var folding = box.querySelector('[data-input-fold], [data-chat-motion="collapse"]') !== null
        if (!(folding && followedBeforeFold) && box.scrollHeight - box.scrollTop - box.clientHeight > TAIL_SLACK) return

        var timer = null
        var frameId = null
        var stopped = false
        var intents = ['wheel', 'touchstart', 'pointerdown', 'keydown']
        // Recheck the target only when rows can have changed since the last scan.
        var promptDirty = false
        var target = null
        var rows = new MutationObserver(function () { promptDirty = true })
        rows.observe(box, {
          childList: true, subtree: true,
          attributeFilter: ['data-chat-turn', 'data-chat-flow-kind']
        })
        function stop() {
          if (stopped) return
          stopped = true
          rows.disconnect()
          clearTimeout(timer)
          if (frameId !== null) cancelAnimationFrame(frameId)
          intents.forEach(function (type) { box.removeEventListener(type, stop, true) })
          if (cancelReturn === stop) cancelReturn = null
        }
        function valid() {
          if (stopped || disposed || returnValue === 'off' || !box.isConnected ||
            document.querySelector(SCROLL_SELECTOR) !== box || document.querySelector(RUNNING_SELECTOR) !== null) return false
          if (target && !target.isConnected && target !== prompt) return false
          if (!promptDirty) return true
          promptDirty = false
          return lastPrompt(box) === prompt
        }
        cancelReturn = stop
        intents.forEach(function (type) { box.addEventListener(type, stop, { passive: true, capture: true }) })

        function land() {
          if (!valid() || box.scrollHeight - box.scrollTop - box.clientHeight > TAIL_SLACK) {
            stop()
            return
          }
          var from = box.scrollTop
          var top = from + target.getBoundingClientRect().top - box.getBoundingClientRect().top - PROMPT_INSET
          var to = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, top))
          if (from - to < 1) {
            stop()
            return
          }
          // The host ignores position samples during native follow. Its reading-intent
          // handler cancels that motion; synchronous scroll delivery then makes the
          // return pending reader input before any resize can reclaim the tail.
          box.removeEventListener('wheel', stop, true)
          box.dispatchEvent(new WheelEvent('wheel', { deltaY: 0, bubbles: true }))
          box.addEventListener('wheel', stop, { passive: true, capture: true })
          function write(top) {
            box.scrollTop = top
            box.dispatchEvent(new Event('scroll'))
          }
          function finish() {
            box.dispatchEvent(new Event('scrollend'))
            stop()
          }
          if (prefersReducedMotion()) {
            write(to)
            finish()
            return
          }
          var startedAt
          var duration = returnDurationValue
          function frame(now) {
            frameId = null
            if (!valid()) {
              stop()
              return
            }
            var progress = Math.min(1, (now - startedAt) / duration)
            write(from + (to - from) * (1 - Math.pow(1 - progress, 3)))
            if (progress < 1) frameId = requestAnimationFrame(frame)
            else finish()
          }
          // Leave the host’s 25px follow tolerance before an early native scrollend.
          write(Math.max(to, from - 32))
          from = box.scrollTop
          startedAt = performance.now()
          frameId = requestAnimationFrame(frame)
        }

        var waited = 0
        var quiet = 0
        function settle() {
          if (!valid()) {
            stop()
            return
          }
          var top = box.scrollTop
          var height = box.scrollHeight
          target = returnValue === 'answer' ? answerFor(box, prompt) : prompt
          var promptTop = target && target.getBoundingClientRect().top + top
          timer = setTimeout(function () {
            waited += QUIET_STEP
            var folding = box.querySelector('[data-input-fold], [data-chat-motion="collapse"]') !== null
            quiet = !folding && box.scrollTop === top && box.scrollHeight === height &&
              target && (target === prompt || answerFor(box, prompt) === target) &&
              target.getBoundingClientRect().top + box.scrollTop === promptTop ? quiet + QUIET_STEP : 0
            if (quiet >= QUIET_DURATION) land()
            else if (waited >= QUIET_CAP) stop()
            else settle()
          }, QUIET_STEP)
        }
        settle()
      }

      function probe(removed) {
        if (disposed) return
        var box = document.querySelector(SCROLL_SELECTOR)
        var next = document.querySelector(RUNNING_SELECTOR)
        if (next !== null) {
          cancel()
          activeBox = box
          activePrompt = box === null ? null : lastPrompt(box)
          activeTail = box !== null && box.scrollHeight - box.scrollTop - box.clientHeight <= TAIL_SLACK
          watching = true
          return
        }
        if (!watching && !removed) return
        var prompt = box === null ? null : lastPrompt(box)
        // A final question reply or steering row can arrive with the completion update.
        var sameTurn = !watching || box === activeBox && (prompt === activePrompt ||
          activePrompt !== null && activePrompt.isConnected && prompt !== null &&
          prompt.getAttribute('data-chat-turn') === activePrompt.getAttribute('data-chat-turn'))
        var followedBeforeFold = watching && activeTail
        watching = false
        activeBox = null
        activePrompt = null
        activeTail = false
        if (sameTurn) returnToPrompt(box, prompt, followedBeforeFold)
        else cancel()
      }

      probe(false)
      var observer = new MutationObserver(schedule)
      observer.observe(document.body, { childList: true, subtree: true })
      return function () {
        disposed = true
        observer.disconnect()
        if (probeFrame !== null) cancelAnimationFrame(probeFrame)
        cancel()
      }
    }

    function turnSummary(snapshot, turn, seq) {
      var ids = new Set()
      var roots = 0
      var nested = 0
      var failed = 0
      var answerKey = null
      var dispatches = []
      function count(block, child) {
        if (block.kind !== 'tool-result' || ids.has(block.callId)) return
        ids.add(block.callId)
        if (child) nested += 1
        else roots += 1
        if (block.isError) failed += 1
        else if ((block.name === 'subagent' || block.name === 'subagent_fork' || block.name === 'subagent_coordinator') &&
          block.meta?.kind === 'activation' && (block.meta.name || block.meta.subagentId)) {
          dispatches.push({ name: block.meta.name, id: block.meta.subagentId, task: readArg(block.args, 'description', 240) })
        }
        for (var sub of block.subCalls) count(sub, true)
      }
      for (var key of snapshot.locations.getTurn(turn.turn)) {
        var node = snapshot.nodes.get(key)
        if (!node) continue
        if (node.kind === 'tool-call') count(node.data.root, false)
        if (node.kind === 'assistant-step' && node.data.finalNode?.seq === seq) answerKey = node.key
      }
      return { roots: roots, nested: nested, failed: failed, answerKey: answerKey, dispatches: dispatches }
    }

    function TurnSummary(props) {
      var t = props.t
      var turn = props.turn
      // A closed turn has settled calls; keep its selector result stable across later turns.
      var select = React.useMemo(function () {
        var summary
        return function (snapshot) {
          if (!summary) summary = turnSummary(snapshot, turn, props.seq)
          return summary
        }
      }, [turn, props.seq])
      var summary = props.useChat(select)
      var parts = []
      if (summary.roots) {
        parts.push(t('stats.outer') + ' ' + summary.roots)
        if (summary.nested) parts.push(t('stats.children') + ' ' + summary.nested)
        parts.push(t('stats.failed') + ' ' + summary.failed)
        if (turn.start && turn.end) {
          var elapsed = Math.max(0, turn.end.time - turn.start.time)
          parts.push(t('stats.duration') + ' ' + (elapsed / 1000).toFixed(1) + 's')
        }
      }
      var stats = h('div', { className: 'ks-stats', 'data-ks-answer': summary.answerKey,
        'data-ks-turn': turn.turn, hidden: !parts.length }, parts.join(' · '))
      if (!turn.end || !summary.dispatches.length) return stats
      return h(React.Fragment, null,
        h(DispatchCards, { owner: props, dispatches: summary.dispatches }), stats)
    }

    // Receipts use full names, while the parent catalog stores sibling-local names.
    function DispatchCards(props) {
      var owner = props.owner
      var catalog = owner.useSessions(function (state) {
        return state.projectionsBySession[owner.sessionId]?.values.subagentCatalog
      })
      if (!catalog?.length) return null
      var seen = new Set()
      var cards = []
      for (var receipt of props.dispatches) {
        var local = receipt.name?.split('/').pop()
        var entry = catalog.find(function (item) {
          if (receipt.id) return item.id === receipt.id
          return item.id === receipt.name || (local && item.name === local)
        })
        if (!entry || entry.mode === 'external' || seen.has(entry.id)) continue
        // Forks can show older inherited turns; a later namesake is not their child.
        if (entry.createdAt > owner.turn.end.time) continue
        seen.add(entry.id)
        cards.push(h(DispatchCard, { key: entry.id, owner: owner, entry: entry, receipt: receipt, number: cards.length + 1 }))
      }
      if (!cards.length) return null
      return h('div', { className: 'ks-dispatches' },
        h('div', { className: 'ks-dispatch-grid' }, cards))
    }

    function maidBadge() {
      return h('svg', { className: 'ks-maid-badge', width: 30, height: 30, viewBox: '0 0 48 48',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round', 'aria-hidden': true },
        h('circle', { cx: 24, cy: 24, r: 22, fill: 'currentColor', fillOpacity: .1, strokeOpacity: .28 }),
        h('path', { d: 'M10 23 11 11 20 16Q24 15 28 16L37 11 38 23C41 40 7 40 10 23Z', fill: 'var(--dsw-alias-bg-layer-1)' }),
        h('path', { d: 'M16 16Q13 10 19 11Q20 6 24 10Q28 6 29 11Q35 10 32 16Q24 13 16 16Z', fill: 'var(--dsw-alias-bg-layer-1)' }),
        h('path', { d: 'M17 23v2m14-2v2m-10 2q1.5 3 3 0 1.5 3 3 0' }),
        h('path', { d: 'M14 28h2m16 0h2', stroke: '#f69ba8', strokeWidth: 2.5 }),
        h('path', { d: 'm24 36-6-3v7l6-3 6 3v-7Z', fill: 'currentColor' }))
    }

    function DispatchCard(props) {
      var owner = props.owner
      var t = owner.t
      var entry = props.entry
      var summary = owner.useSessions(function (state) { return state.byId[entry.id] })
      var selection = owner.useSessions(function (state) { return state.projectionsBySession[entry.id]?.values.modelSelection })
      var active = owner.useSessionStatus(function (statuses) { return statuses.get(entry.id)?.running })
      var status = memberStatus(active ?? summary?.running, summary)
      var route = selection?.lastUsed || selection?.next
      var model = route ? route.provider + ' / ' + route.model : t('dispatch.noModel')
      var caption = route ? t(selection.lastUsed ? 'dispatch.model' : 'dispatch.next') + ': ' + model : model
      var name = props.receipt.name || entry.name || entry.id
      var task = entry.label || props.receipt.task || t('dispatch.noTask')
      return h('button', {
        type: 'button', className: 'ks-dispatch', 'data-state': status,
        onClick: function () {
          owner.openChild({ parentSessionId: owner.sessionId, childSessionId: entry.id, mode: entry.mode })
        }
      },
        h('svg', { className: 'ks-flight', viewBox: '0 0 150 74', fill: 'none', 'aria-hidden': true },
          h('ellipse', { cx: 93, cy: 34, rx: 81, ry: 20, transform: 'rotate(-22 93 34)', stroke: 'currentColor' }),
          h('path', { d: 'M58 9q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8M116 47q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6', fill: 'currentColor' })),
        h('span', { className: 'ks-dispatch-top' }, maidBadge(),
          h('span', { className: 'ks-dispatch-id' },
            h('span', { className: 'ks-dispatch-kicker' }, t('dispatch.title'), '  /  ', String(props.number).padStart(2, '0')),
            h('strong', { title: name }, name),
            h('span', { className: 'ks-dispatch-task' }, task)),
          h('span', { className: 'ks-dispatch-state' }, t('team.' + status))),
        h('span', { className: 'ks-dispatch-foot' },
          settingIcon('coordinator'), h('span', { className: 'ks-route', title: caption, 'aria-label': caption }, model),
          h('span', { className: 'ks-open' }, t('dispatch.open'),
            h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
              h('path', { d: 'M3 13 13 3M4 3h9v9', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }))))
      )
    }

    function memberStatus(running, summary) {
      return running ? 'running' : summary?.projectionValues?.subagentTiming?.lastTurnCompleted ? 'ended' :
        running === false ? 'idle' : 'unknown'
    }

    function TeamStatus(props) {
      var t = props.t
      var entries = props.useSessions(function (state) {
        return state.projectionsBySession[props.sessionId]?.values.subagentCatalog
      })
      var summaries = props.useSessions(function (state) { return state.byId })
      var statuses = props.useSessionStatus(function (value) { return value })
      var members = (entries || []).filter(function (entry) { return entry.mode !== 'external' })
      if (!members.length) return null
      var icons = {
        ended: 'M2.5 7l3 3 6-6',
        idle: 'M4.5 7h5',
        unknown: 'M3 7h.1M7 7h.1M11 7h.1'
      }
      return h('div', { className: 'ks-team', role: 'list' }, members.map(function (entry) {
        var summary = summaries[entry.id]
        var running = statuses.get(entry.id)?.running ?? summary?.running
        var state = memberStatus(running, summary)
        var name = entry.name || entry.label || entry.id
        var status = t('team.' + state)
        return h('div', { key: entry.id, className: 'ks-team-row', role: 'listitem' },
          h('span', { className: 'ks-team-icon', 'data-state': state, title: status, role: 'img', 'aria-label': status },
            h('svg', { width: 14, height: 14, viewBox: '0 0 14 14', 'aria-hidden': true, fill: 'none', stroke: 'currentColor' },
              running ? h('circle', { cx: 7, cy: 7, r: 3.5, fill: 'currentColor' }) :
              h('path', { d: icons[state], strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' }))),
          h('span', { className: 'ks-team-name', title: name }, name),
          running ? h('span', { className: 'ks-team-active', 'aria-hidden': true }, status) : null,
          entry.name && entry.label ? h('span', { className: 'ks-team-task', title: entry.label }, entry.label) : null)
      }))
    }

    function RunCodeRow(props) {
      var block = props.block
      var t = props.t
      var folded = props.useStepMode(function (value) { return value === STEPS })
      var settled = block.kind === 'tool-result'
      var failed = settled === true && block.isError === true
      var subCalls = Array.isArray(block.subCalls) ? block.subCalls : []
      var count = subCalls.length

      var description = readArg(block.args, 'description', 200)
      var code = readArg(block.args, 'code', 6000)
      // The arguments stream in declaration order, so a running call carries the
      // code long before its description exists. Standing the code's first line in
      // for it would show that line and then swap once the real text arrives.
      if (description === '' && settled) description = trimTo(String(code).split('\n')[0] || '', 120)
      // A description that is still arriving would restart the reveal on every
      // chunk; hold it back until the field closes so the animation runs once,
      // over the text it was written for.
      if (description !== '' && !settled && !argComplete(block.args, 'description')) description = ''
      var output = settled ? contentText(block.content, 1600) : ''
      if (settled && output === '' && block.error) {
        output = trimTo(String(block.error.reason || block.error.name || ''), 1600)
      }
      var failedCalls = 0
      for (var callIndex = 0; callIndex < subCalls.length; callIndex += 1) {
        var child = subCalls[callIndex]
        if (child && child.kind === 'tool-result' && child.isError === true) failedCalls += 1
      }
      var breakdown = summarizeSubCalls(subCalls, t)
      var duration = ''
      if (settled && typeof block.callTime === 'number' && typeof block.time === 'number' && block.time >= block.callTime) {
        duration = Math.max(1, Math.round((block.time - block.callTime) / 1000)) + 's'
      }

      var statePair = React.useState(!settled)
      var open = statePair[0]
      var setOpen = statePair[1]
      var rootRef = React.useRef(null)

      React.useEffect(function () {
        if (!folded) return
        setOpen(!settled)
      }, [folded, settled])

      var bodyRef = React.useRef(null)
      var animatedRef = React.useRef(false)
      var previousRef = React.useRef({ open: open, folded: folded })

      React.useLayoutEffect(function () {
        var node = rootRef.current
        var body = bodyRef.current
        // The slot renderer wraps entries in a [data-slot] anchor, so the tool
        // row is an ancestor rather than the immediate parent.
        var host = node && typeof node.closest === 'function' ? node.closest('[data-chat-call-id]') : null
        var box = host ? host.querySelector('[data-subcalls]') : null
        var bodyShown = open
        var boxShown = !folded || open
        if (!animatedRef.current) {
          animatedRef.current = true
          if (body) body.style.display = bodyShown ? '' : 'none'
          if (box) box.style.display = boxShown ? '' : 'none'
          return
        }
        var previous = previousRef.current
        if (previous.open === open && previous.folded === folded) {
          if (body && !bodyShown && !hasRunningAnimation(body)) body.style.display = 'none'
          if (box && !boxShown && !hasRunningAnimation(box)) box.style.display = 'none'
          return
        }
        previousRef.current = { open: open, folded: folded }
        if (body) reveal(body, bodyShown)
        if (box) reveal(box, boxShown)
      }, [open, folded, count, settled])

      React.useLayoutEffect(function () {
        if (settled) return
        var body = bodyRef.current
        if (!body) return
        var blocks = body.querySelectorAll('.ks-code, .ks-output')
        for (var index = 0; index < blocks.length; index += 1) {
          blocks[index].scrollTop = blocks[index].scrollHeight
        }
      }, [code, output, settled, open])

      var state = failed ? 'error' : settled ? 'done' : 'running'
      var label = t('tool.code')

      return h('div', { ref: rootRef, className: 'ks-root', 'data-ks-state': state },
        h('button', {
          type: 'button',
          className: 'ks-row',
          'aria-expanded': open,
          onClick: function () { setOpen(!open) }
        },
          h('span', { className: 'ks-lead' }, h(primitives.IconCodeOutlineRegular, { size: 14 })),
          h('span', { className: 'ks-title' }, label),
          description === '' ? null : h('span', { className: 'ks-sep' }),
          description === '' ? null : h(ScrambleText, { className: 'ks-summary', key: 'filled', text: description }),
          failedCalls === 0 ? null : h('span', { className: 'ks-failed' }, String(failedCalls) + ' ' + t('tool.failedUnit')),
          breakdown === '' ? null : h('span', { className: 'ks-count', title: breakdown }, breakdown),
          duration === '' ? null : h('span', { className: 'ks-dur' }, duration),
          h('span', { className: 'ks-state', 'data-state': state }),
          h('span', { className: 'ks-chev', 'data-open': open || undefined },
            h(primitives.IconChevronDownOutlineRegular, { size: 12 })
          )
        ),
        h('div', { ref: bodyRef, className: 'ks-body' },
          code === '' ? null : h('pre', { className: 'ks-code' }, code),
          output === '' ? null : h('pre', { className: 'ks-output', 'data-error': failed || undefined }, output)
        )
      )
    }

    function Preference(props) {
      var pair = React.useState(false)
      var open = pair[0]
      var setOpen = pair[1]
      var buttonRef = React.useRef(null)
      // Native rows leave the chevron at its default size, as the shell's row does.
      var nativeRow = props.appearance === 'native'
      var selector = h('button', {
        ref: buttonRef,
        type: 'button',
        className: 'ks-selector',
        'aria-label': nativeRow ? undefined : props.title + ': ' + props.selectedLabel,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        disabled: props.disabled,
        onClick: function () { setOpen(!open) }
      }, props.selectedLabel, h(primitives.IconChevronDownOutlineRegular, nativeRow ? { className: 'ks-pref-chevron' } : { size: 12 }))

      return h('div', { className: nativeRow ? 'ks-pref ks-pref-native' : 'ks-pref' },
        h('div', { className: 'ks-pref-text' },
          h('div', { className: 'ks-pref-title' }, props.title),
          h('div', { className: 'ks-pref-desc' }, props.description)
        ),
        h(primitives.Menu, {
          open: open,
          onClose: function () { setOpen(false) },
          items: props.options,
          selectedId: props.value,
          onSelect: function (id) {
            setOpen(false)
            if (buttonRef.current) buttonRef.current.focus({ preventScroll: true })
            if (!props.disabled) props.onSelect(id)
          },
          align: 'end',
          portal: true,
          anchor: selector
        })
      )
    }

    function StepDisplayRow(props) {
      var t = props.t
      var useForm = props.useForm
      var flagValue = props.useStepMode(function (value) { return value })
      var finalState = props.useFinalOnly(function (value) { return value })
      var managed = finalState.previous !== null
      var view = useForm(function (snapshot) { return snapshot.value ? snapshot.value.transcriptView : undefined })
      var timing = useForm(function (snapshot) { return snapshot.value ? snapshot.value.collapseTiming : undefined })
      var replies = useForm(function (snapshot) { return snapshot.value ? snapshot.value.foldedReplies : undefined })

      var mode = flagValue === STEPS ? STEPS : normalizeView(view)
      var modeOptions = ['compact', 'standard', 'detailed', STEPS, 'verbose'].map(function (id) {
        return { id: id, label: t('mode.' + id) }
      })
      var timingValue = timing === 'next-input' ? 'next-input' : 'completion'
      var timingOptions = [
        { id: 'completion', label: t('collapse.completion') },
        { id: 'next-input', label: t('collapse.nextInput') }
      ]
      var replyValue = replies === 'final' ? 'final' : 'all'
      var replyOptions = [
        { id: 'all', label: t('replies.all') },
        { id: 'final', label: t('replies.final') }
      ]
      var collapseLabel = timingValue === 'next-input' ? 'collapse.nextInput' : 'collapse.completion'

      return h(React.Fragment, null,
        h(Preference, {
          appearance: 'native',
          title: t('mode.title'),
          description: t(managed ? 'final.managed' : 'mode.description'),
          disabled: finalState.busy,
          value: mode,
          selectedLabel: t('mode.' + mode),
          options: modeOptions,
          onSelect: function (id) { props.chooseStepMode(id) }
        }),
        finalState.error ? h('div', { className: 'ks-member-error', role: 'alert' }, t('final.error')) : null,
        timing === undefined || managed ? null : h(Preference, {
          disabled: finalState.busy,
          appearance: 'native',
          title: t('collapse.title'),
          description: t('collapse.description'),
          value: timingValue,
          selectedLabel: t(collapseLabel),
          options: timingOptions,
          onSelect: function (id) { props.setCollapseTiming(id) }
        }),
        !managed && mode !== 'verbose' && replies !== undefined ? h(Preference, {
          appearance: 'native',
          title: t('replies.title'),
          disabled: finalState.busy,
          description: t('replies.description'),
          value: replyValue,
          selectedLabel: t('replies.' + replyValue),
          options: replyOptions,
          onSelect: function (id) { props.setFoldedReplies(id) }
        }) : null
      )
    }

    function memberDraft(value, prefix) {
      value = value || {}
      return {
        provider: value[prefix + 'Provider'] || '',
        model: value[prefix + 'Model'] || '',
        effort: value[prefix + 'ReasoningEffort'] || '',
        tokens: value[prefix + 'MaxTokens'] ? String(value[prefix + 'MaxTokens']) : ''
      }
    }

    function settingsDraft(value, group) {
      return group === 'limits' ? memberLimitsDraft(value) : memberDraft(value, group)
    }

    function memberLimitsDraft(value) {
      value = value || {}
      return {
        smartRouting: value.smartRouting === true,
        memberMaxDepth: String(value.memberMaxDepth === undefined ? 1 : value.memberMaxDepth),
        memberMaxCount: String(value.memberMaxCount === undefined ? 8 : value.memberMaxCount)
      }
    }

    var settingIcons = {
      display: 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 21h8m-4-4v4M7 8h10M7 12h6',
      team: 'M12 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM6 20v-2a6 6 0 0 1 12 0v2M4 6a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6M2 19v-1q0-3 3-4m17 5v-1q0-3-3-4',
      limits: 'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h2m4 0h10M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm-8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
      coordinator: 'M12 3 3 7l9 4 9-4-9-4Zm-9 9 9 4 9-4M3 17l9 4 9-4',
      member: 'm8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16',
      reload: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6'
    }

    function settingIcon(name) {
      return h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: settingIcons[name] }))
    }

    function sectionHeading(icon, title, note, action) {
      return h('div', { className: 'ks-heading' },
        h('span', { className: 'ks-emblem' }, settingIcon(icon)), h('h3', null, title),
        note ? h('span', { className: 'ks-note' }, note) : null, action)
    }

    function orbitArtwork() {
      function star(x, y, scale) {
        return h('path', { transform: 'translate(' + x + ' ' + y + ') scale(' + scale + ')',
          fill: 'currentColor', d: 'M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z' })
      }
      return h('svg', { className: 'ks-orbit', viewBox: '0 0 300 128', 'aria-hidden': true, fill: 'none' },
        h('g', { stroke: 'currentColor', transform: 'rotate(-18 161 66)' },
          h('ellipse', { cx: 161, cy: 66, rx: 152, ry: 40, opacity: .22 }),
          h('ellipse', { cx: 161, cy: 66, rx: 121, ry: 31, opacity: .5, strokeDasharray: '3 5' }),
          h('circle', { cx: 57, cy: 82, r: 5, fill: 'currentColor' }),
          h('circle', { cx: 272, cy: 54, r: 4, fill: '#ffcd88', stroke: 'none' })),
        h('circle', { cx: 162, cy: 63, r: 55, fill: 'currentColor', opacity: .09 }),
        h('g', { transform: 'rotate(-9 162 63)', strokeLinejoin: 'round', strokeLinecap: 'round' },
          h('path', { d: 'M126 55 130 24Q132 20 151 36Q164 32 176 36Q198 20 198 27L199 57C212 112 112 112 126 55Z',
            fill: 'var(--dsw-alias-bg-layer-1)', stroke: 'currentColor', strokeWidth: 2.5 }),
          h('path', { d: 'm134 32 9 7-10 5Zm58 1-9 6 10 6Z', fill: '#ffaeaa' }),
          h('path', { d: 'M146 58v5m32-5v5m-22 2q3 6 6 0 3 6 6 0', stroke: 'var(--dsw-alias-label-primary)', strokeWidth: 3 }),
          h('path', { d: 'M136 66h6m40 0h6', stroke: '#ffaeaa', strokeWidth: 4 })),
        h('path', { d: 'M124 66C36 120 179 97 233 50Q254 29 199 41', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' }),
        star(77, 38, .8), star(103, 45, .38), star(235, 92, 1), star(257, 76, .5), star(201, 22, .63))
    }

    function MemberModelSettings(props) {
      var t = props.translate
      var snapshot = props.useMemberForm(function (value) { return value })
      var mirror = props.useSettingsMirror(function (value) { return value })
      var editorPair = React.useState({})
      var editors = editorPair[0]
      var setEditors = editorPair[1]
      var catalogPair = React.useState({ value: null, busy: true, error: '' })
      var catalog = catalogPair[0]
      var setCatalog = catalogPair[1]
      var retryPair = React.useState(0)
      var savePair = React.useState({ busy: false, status: '' })
      var saving = savePair[0]
      var setSaving = savePair[1]
      var saveLock = React.useRef(false)
      var mounted = React.useRef(false)
      React.useEffect(function () {
        mounted.current = true
        return function () { mounted.current = false }
      }, [])
      React.useEffect(function () {
        var active = true
        setCatalog(function (previous) { return { value: previous.value, busy: true, error: '' } })
        props.loadMemberCatalog().then(function (value) {
          if (active) setCatalog({ value: value, busy: false, error: '' })
        }, function (error) {
          if (active) setCatalog(function (previous) {
            return { value: previous.value, busy: false, error: error instanceof Error ? error.message : String(error) }
          })
        })
        return function () { active = false }
      }, [retryPair[0], props.loadMemberCatalog])

      var groups = catalog.value ? catalog.value.groups : []
      var failures = catalog.value ? catalog.value.failures : []
      var disabled = saving.busy || snapshot.status !== 'ready' || !snapshot.writable || !snapshot.value

      function draftFor(group) {
        return editors[group] ? editors[group].draft : settingsDraft(snapshot.value, group)
      }
      function hasConflict(group) {
        return editors[group] !== undefined && editors[group].revision !== snapshot.revision
      }
      function change(group, patch) {
        if (disabled) return
        setEditors(function (previous) {
          var editor = previous[group]
          return Object.assign({}, previous, { [group]: {
            draft: Object.assign({}, editor ? editor.draft : settingsDraft(snapshot.value, group), patch),
            revision: editor ? editor.revision : snapshot.revision
          } })
        })
        setSaving({ busy: false, status: '' })
      }
      function restore(group) {
        setEditors(function (previous) {
          var next = Object.assign({}, previous)
          delete next[group]
          return next
        })
        setSaving({ busy: false, status: '' })
      }
      async function save(group, changes) {
        if (disabled || !editors[group] || hasConflict(group) || saveLock.current) return
        var revision = editors[group].revision
        saveLock.current = true
        setSaving({ busy: true, group: group, status: '' })
        try {
          var accepted = await props.memberForm.mutate(changes, revision)
          if (!mounted.current) return
          if (accepted) {
            var saved = props.memberForm.getSnapshot()
            setEditors(function (previous) {
              var next = Object.assign({}, previous)
              delete next[group]
              for (var key of Object.keys(next)) {
                if (next[key].revision === revision) next[key] = Object.assign({}, next[key], { revision: saved.revision })
              }
              return next
            })
          }
          setSaving({ busy: false, group: group, status: accepted ? 'member.saved' : 'member.saveError' })
        } catch (error) {
          if (mounted.current) setSaving({ busy: false, group: group, status: 'member.saveError' })
        } finally {
          saveLock.current = false
        }
      }
      function field(label, control, help) {
        return h('label', { className: 'ks-member-field' }, h('span', null, t(label)), control,
          help ? h('span', { className: 'ks-pref-desc' }, t(help)) : null)
      }
      function missing(value) {
        return h('option', { key: 'missing:' + value, value: value, disabled: true }, t('member.missing') + value)
      }
      function saveStatus(group, key) {
        if (saving.group !== group) return null
        return saving.status === 'member.saved'
          ? h('div', { role: 'status', className: 'ks-saved' }, t(key))
          : saving.status === 'member.saveError' ? h('div', { role: 'alert', className: 'ks-member-error' }, t(saving.status)) : null
      }
      function modelEditor(group) {
        var coordinator = group === 'coordinator'
        var draft = draftFor(group)
        var routeDefault = coordinator ? 'member.inherit' : 'member.routeDefault'
        var provider = groups.find(function (item) { return item.id === draft.provider })
        var models = provider ? provider.models : []
        var model = models.find(function (item) { return item.id === draft.model })
        var efforts = model && model.reasoning ? model.reasoning.efforts : []
        var effort = efforts.find(function (item) { return item.id === draft.effort })
        var tokens = draft.tokens.trim()
        var validTokens = tokens === '' || (/^[0-9]+$/.test(tokens) && Number.isSafeInteger(Number(tokens)) && Number(tokens) > 0)
        var validation = ''
        if (!validTokens) validation = 'member.invalidTokens'
        else if (Boolean(draft.provider) !== Boolean(draft.model)) validation = 'member.incomplete'
        else if (!draft.provider && (draft.effort || tokens !== '')) validation = 'member.parametersNeedModel'
        else if (catalog.value && (draft.provider && (!provider || !model) || draft.effort && !effort)) validation = 'member.unavailable'
        var conflict = hasConflict(group)
        var canSave = !disabled && editors[group] && !validation && !conflict
          && (coordinator && !draft.provider || !catalog.busy && !catalog.error && catalog.value)

        return h('section', { className: 'ks-card ks-model' },
          h('h4', null, settingIcon(group), t(coordinator ? 'member.coordinatorTitle' : 'member.workerTitle'),
            editors[group] ? h('span', { className: 'ks-draft' }, t('page.draft')) : null),
          h('div', { className: 'ks-pref-desc' }, t(coordinator ? 'member.coordinatorScope' : 'member.workerScope')),
          h('div', { className: 'ks-member-fields' },
            field('member.provider', h('select', {
              value: draft.provider, disabled: disabled || catalog.busy,
              onChange: function (event) {
                var value = event.target.value
                change(group, { provider: value, model: '', effort: '', tokens: value ? draft.tokens : '' })
              }
            }, h('option', { value: '' }, t(routeDefault)),
            draft.provider && !provider ? missing(draft.provider) : null,
            groups.map(function (group) { return h('option', { key: group.id, value: group.id }, group.name) }))),
            field('member.model', h('select', {
              value: draft.model, disabled: disabled || catalog.busy || !provider,
              onChange: function (event) { change(group, { model: event.target.value, effort: '' }) }
            }, h('option', { value: '' }, t(coordinator && draft.provider ? 'member.chooseModel' : routeDefault)),
            draft.model && !model ? missing(draft.model) : null,
            models.map(function (item) { return h('option', { key: item.id, value: item.id }, item.name) }))),
            field('member.effort', h('select', {
              value: draft.effort, disabled: disabled || catalog.busy || !model,
              onChange: function (event) { change(group, { effort: event.target.value }) }
            }, h('option', { value: '' }, t('member.default')),
            draft.effort && !effort ? missing(draft.effort) : null,
            efforts.map(function (item) { return h('option', { key: item.id, value: item.id, title: item.description }, item.name) })),
            model && efforts.length === 0 ? 'member.noEffort' : null),
            field('member.tokens', h('input', {
              type: 'text', inputMode: 'numeric', value: draft.tokens, placeholder: t('member.default'),
              disabled: disabled || (coordinator && !draft.provider), 'aria-invalid': !validTokens,
              onChange: function (event) { change(group, { tokens: event.target.value }) }
            }), 'member.tokensHelp')
          ),
          validation ? h('div', { className: 'ks-member-error', role: 'alert' }, t(validation)) : null,
          conflict ? h('div', { className: 'ks-member-error', role: 'alert' }, t('member.conflict')) : null,
          h('div', { className: 'ks-member-actions' },
            h('button', { type: 'button', disabled: !canSave, onClick: function () {
              void save(group, [
                { op: 'set', path: [group + 'Provider'], value: draft.provider },
                { op: 'set', path: [group + 'Model'], value: draft.model },
                { op: 'set', path: [group + 'ReasoningEffort'], value: draft.effort },
                { op: 'set', path: [group + 'MaxTokens'], value: tokens === '' ? 0 : Number(tokens) }
              ])
            } }, t(saving.busy && saving.group === group ? 'member.saving' : coordinator ? 'member.saveCoordinator' : 'member.saveWorker')),
            h('button', { type: 'button', disabled: saving.busy || !snapshot.value, onClick: function () { restore(group) } }, t('member.reset'))
          ),
          saveStatus(group, coordinator ? 'member.coordinatorSaved' : 'member.workerSaved')
        )
      }

      var limitsDraft = draftFor('limits')
      var depth = limitsDraft.memberMaxDepth.trim()
      var count = limitsDraft.memberMaxCount.trim()
      var validDepth = depth === '0' || depth === '1'
      var validCount = /^[0-9]+$/.test(count) && Number.isSafeInteger(Number(count)) && Number(count) >= 1
      var limitsValidation = !validDepth ? 'member.invalidDepth' : !validCount ? 'member.invalidCount' : ''
      var limitsConflict = hasConflict('limits')
      var canSaveLimits = !disabled && editors.limits && !limitsValidation && !limitsConflict
      var errors = []
      if (mirror.error) errors.push(t('member.configError') + ' ' + mirror.error)
      if (snapshot.status === 'unavailable') errors.push(t('member.configUnavailable'))
      if (catalog.error) errors.push(t('member.catalogError') + ' ' + catalog.error)
      failures.forEach(function (failure) { errors.push(failure.name + ': ' + failure.message) })
      if (snapshot.status === 'ready' && !snapshot.writable) errors.push(t('member.readOnly'))
      return h('div', { className: 'ks-member', 'aria-busy': saving.busy || catalog.busy },
        h('section', null,
          sectionHeading('team', t('member.title'), t('page.independent'),
            h('button', { className: 'ks-reload', type: 'button', disabled: catalog.busy || saving.busy,
              onClick: function () { retryPair[1](function (value) { return value + 1 }) }
            }, settingIcon('reload'), t('member.reload'))),
          h('div', { className: 'ks-pref-desc' }, t('member.scope')),
          snapshot.status === 'loading' && !mirror.error ? h('div', { role: 'status', className: 'ks-pref-desc' }, t('member.loading')) : null,
          catalog.busy ? h('div', { role: 'status', className: 'ks-pref-desc' }, t('member.catalogLoading')) : null,
          catalog.value && !catalog.busy && groups.length === 0 ? h('div', { role: 'status', className: 'ks-pref-desc' }, t('member.emptyCatalog')) : null,
          errors.length ? h('div', { className: 'ks-member-error', role: 'alert' }, errors.map(function (error, index) {
            return h('div', { key: index }, error)
          })) : null,
          mirror.error && !mirror.view ? h('button', { type: 'button', disabled: saving.busy, onClick: function () { void props.ensureMemberSettings() } }, t('member.retryConfig')) : null,
          h('div', { className: 'ks-models' }, modelEditor('coordinator'), modelEditor('member'))
        ),
        h('section', { className: 'ks-card ks-limits' },
          sectionHeading('limits', t('member.limitsTitle'), editors.limits ? t('page.draft') : null),
          h('div', { className: 'ks-pref-desc' }, t('member.limitsScope')),
          h('div', { className: 'ks-member-fields' },
            field('member.routing', h('select', {
              value: limitsDraft.smartRouting ? 'smart' : 'strict', disabled: disabled,
              onChange: function (event) { change('limits', { smartRouting: event.target.value === 'smart' }) }
            }, h('option', { value: 'strict' }, t('member.strict')),
            h('option', { value: 'smart' }, t('member.smart'))), 'member.routingHelp'),
            field('member.depth', h('select', {
              value: limitsDraft.memberMaxDepth, disabled: disabled, 'aria-invalid': !validDepth,
              onChange: function (event) { change('limits', { memberMaxDepth: event.target.value }) }
            }, !validDepth ? missing(limitsDraft.memberMaxDepth) : null,
            h('option', { value: '0' }, t('member.depth0')),
            h('option', { value: '1' }, t('member.depth1'))), 'member.depthHelp'),
            field('member.count', h('input', {
              type: 'text', inputMode: 'numeric', value: limitsDraft.memberMaxCount,
              disabled: disabled, 'aria-invalid': !validCount,
              onChange: function (event) { change('limits', { memberMaxCount: event.target.value }) }
            }), 'member.countHelp')
          ),
          limitsValidation ? h('div', { className: 'ks-member-error', role: 'alert' }, t(limitsValidation)) : null,
          limitsConflict ? h('div', { className: 'ks-member-error', role: 'alert' }, t('member.conflict')) : null,
          h('div', { className: 'ks-member-actions' },
            h('button', { type: 'button', disabled: !canSaveLimits, onClick: function () { void save('limits', [
              { op: 'set', path: ['smartRouting'], value: limitsDraft.smartRouting },
              { op: 'set', path: ['memberMaxDepth'], value: Number(depth) },
              { op: 'set', path: ['memberMaxCount'], value: Number(count) }
            ]) } }, t(saving.busy && saving.group === 'limits' ? 'member.saving' : 'member.saveLimits')),
            h('button', { type: 'button', disabled: saving.busy || !snapshot.value, onClick: function () { restore('limits') } }, t('member.reset'))
          ),
          saveStatus('limits', 'member.limitsSaved')
        )
      )
    }

    function KatyaSection(props) {
      var t = props.translate
      var finalState = props.useFinalOnly(function (value) { return value })
      var finalOn = finalState.previous !== null
      var writable = props.useForm(function (snapshot) { return snapshot.writable })
      var target = props.useReturnMode(function (value) { return value })
      var duration = props.useReturnDuration(function (value) { return value })
      function durationLabel(value) { return String(value / 1000) + ' ' + t('return.seconds') }
      return h('div', { className: 'ks-section' },
        h('header', { className: 'ks-hero' },
          h('div', null, h('h2', null, t('page.heading')), h('p', null, t('page.subtitle'))),
          orbitArtwork()
        ),
        h('section', { className: 'ks-card ks-display' },
          sectionHeading('display', t('page.display'), t('page.immediate')),
          h(ConversationWidth, props),
          h(Preference, {
            title: t('final.title'),
            description: t('final.description'),
            value: finalOn ? 'on' : 'off',
            selectedLabel: t(finalOn ? 'return.on' : 'return.off'),
            disabled: finalState.busy || !writable,
            options: [
              { id: 'on', label: t('return.on') },
              { id: 'off', label: t('return.off') }
            ],
            onSelect: function (id) { void props.setFinalOnly(id) }
          }),
          finalState.error ? h('div', { className: 'ks-member-error', role: 'alert' }, t('final.error')) : null,
          h(Preference, {
            title: t('return.title'),
            description: t('return.description'),
            value: target,
            selectedLabel: t(target === 'on' ? 'return.prompt' : 'return.' + target),
            options: [
              { id: 'on', label: t('return.prompt') },
              { id: 'answer', label: t('return.answer') },
              { id: 'off', label: t('return.off') }
            ],
            onSelect: function (id) { props.setReturnMode(id) }
          }),
          h(Preference, {
            title: t('return.duration'),
            disabled: target === 'off',
            description: t('return.durationDescription'),
            value: String(duration),
            selectedLabel: durationLabel(duration),
            options: RETURN_DURATIONS.map(function (value) {
              return { id: String(value), label: durationLabel(value) }
            }),
            onSelect: function (id) { props.setReturnDuration(id) }
          })
        ),
        h(MemberModelSettings, props)
      )
    }

    var inject = ['slots', 'uiWorkspace', 'locale', 'configForms', 'remote', 'remote.models']

    function apply(ctx) {
      ctx.effect(function () {
        return ctx.locale.register(NS, { zh: zh, en: en })
      }, 'katya-steps: dictionaries')

      ctx.effect(function () {
        var tag = document.createElement('style')
        tag.dataset.plugin = 'katya-width'
        function update() {
          tag.textContent = '[data-conversation-content]{--dsh-chat-user-width:' + WIDTHS[widthLevel] + '}' +
            '[data-width-handle]{display:none!important;pointer-events:none!important}'
        }
        update()
        document.head.appendChild(tag)
        var unsubscribe = width.subscribe(update)
        return function () { unsubscribe(); tag.remove() }
      }, 'katya: conversation width')

      // Settings sections render outside this package's dictations, so the page
      // gets a translator bound to its own namespace instead of the shell's.
      var translate = ctx.locale.bind(NS)

      ctx.effect(function () {
        var tag = document.createElement('style')
        tag.dataset.plugin = 'katya-steps'
        tag.textContent = CSS
        document.head.appendChild(tag)
        return function () { tag.remove() }
      }, 'katya-steps: styles')

      ctx.effect(function () {
        return ctx.slots.inject('tool.call.toolview', function () {
          return ctx.slots.register({
            name: 'tool.call.toolview',
            key: 'run_code',
            priority: -1,
            locale: NS,
            inject: function () { return { hooks: { stepMode: stepMode } } }
          }, RunCodeRow)
        })
      }, 'katya-steps: run_code row')

      ctx.effect(function () {
        return ctx.slots.inject('conversation.chat.turnTail', function () {
          return ctx.slots.register({
            name: 'conversation.chat.turnTail', id: 'katya-stats', order: 30, locale: NS,
            inject: function () {
              return { openChild: function (address) { ctx.uiWorkspace.openSession(address) } }
            }
          }, TurnSummary)
        })
      }, 'katya: turn summary')
      ctx.effect(function () {
        return ctx.slots.inject('conversation.session.panel.section', function () {
          return ctx.slots.register({
            name: 'conversation.session.panel.section', id: 'katya-team', order: 40, locale: NS,
            label: function () { return translate('team.title') }
          }, TeamStatus)
        })
      }, 'katya: team status')

      var form = ctx.configForms.get(CHAT_NS)
      var memberForm = ctx.configForms.get('katya')
      var settingsMirror = ctx.configForms.describe()
      async function loadMemberCatalog() {
        var response = await ctx.remote.models.catalog()
        if (!response.ok) throw new Error(response.error.message)
        return response.value
      }
      async function ensureMemberSettings() {
        await settingsMirror.ensure()
      }

      async function saveDisplay(ops, nextBackup, nextFlag) {
        if (finalOnlySnapshot.busy) return false
        var previous = finalOnlySnapshot.previous
        var changingFlag = nextFlag !== undefined && nextFlag !== flag
        var changingBackup = previous !== nextBackup
        var backupChanged = false
        var flagChanged = false
        function storeBackup(value) {
          if (value) window.localStorage.setItem(FINAL_ONLY_KEY, JSON.stringify(value))
          else window.localStorage.removeItem(FINAL_ONLY_KEY)
        }
        publishFinalOnly(previous, true, false)
        try {
          // Stage local changes first so unavailable storage cannot strand the Host in final-only mode.
          if (changingBackup) {
            storeBackup(nextBackup)
            backupChanged = true
          }
          if (changingFlag) {
            window.localStorage.setItem(STORAGE_KEY, nextFlag)
            flagChanged = true
          }
          if (!await form.mutate(ops)) throw new Error('Display settings rejected')
        } catch (error) {
          try {
            if (backupChanged) storeBackup(previous)
            if (flagChanged) window.localStorage.setItem(STORAGE_KEY, flag)
          } catch (rollbackError) { /* Report the persistence failure below. */ }
          publishFinalOnly(previous, false, true)
          return false
        }
        if (changingFlag) setFlag(nextFlag)
        publishFinalOnly(nextBackup, false, false)
        return true
      }

      async function setFinalOnly(id) {
        if (finalOnlySnapshot.busy) return false
        var previous = finalOnlySnapshot.previous
        var enabled = id === 'on'
        if (enabled === (previous !== null)) return true
        var snapshot = form.getSnapshot()
        if (!snapshot.writable || !snapshot.value) return false
        var saved = previous
        if (enabled) {
          var user = snapshot.user || {}
          saved = ['transcriptView', 'collapseTiming', 'foldedReplies'].map(function (field) {
            return Object.prototype.hasOwnProperty.call(user, field)
              ? { op: 'set', path: [field], value: user[field] }
              : { op: 'unset', path: [field] }
          })
        }
        var ops = enabled ? [
          { op: 'set', path: ['transcriptView'], value: 'detailed' },
          { op: 'set', path: ['collapseTiming'], value: 'completion' },
          { op: 'set', path: ['foldedReplies'], value: 'final' }
        ] : saved
        return saveDisplay(ops, enabled ? saved : null)
      }

      function chooseStepMode(id) {
        var previous = finalOnlySnapshot.previous
        var ops = previous ? previous.slice(1) : []
        ops.push({ op: 'set', path: ['transcriptView'], value: id === STEPS ? 'verbose' : id })
        return saveDisplay(ops, null, id === STEPS ? STEPS : 'official')
      }

      ctx.effect(function () {
        return ctx.configForms.whileServed([CHAT_NS], function () {
          return ctx.slots.inject('settings.general.group.display.item', function () {
            return ctx.slots.register({
              name: 'settings.general.group.display.item',
              id: 'transcript-view',
              order: 12,
              priority: -1,
              locale: NS,
              inject: function () {
                return {
                  hooks: { stepMode: stepMode, form: form, finalOnly: finalOnly },
                  chooseStepMode: chooseStepMode,
                  setCollapseTiming: function (value) { void form.set('collapseTiming', value) },
                  setFoldedReplies: function (value) { void form.set('foldedReplies', value) }
                }
              }
            }, StepDisplayRow)
          })
        })
      }, 'katya-steps: settings row')

      ctx.effect(function () {
        return ctx.configForms.whileServed([CHAT_NS], function () {
          return ctx.slots.inject('settings.section', function () {
            return ctx.slots.register({
              name: 'settings.section',
              id: 'katya',
              order: 90,
              label: function () { return translate('page.title') },
              locale: NS,
              inject: function () {
                return {
                  hooks: { width: width, returnMode: returnMode, returnDuration: returnDuration, finalOnly: finalOnly, form: form, memberForm: memberForm, settingsMirror: settingsMirror },
                  memberForm: memberForm,
                  loadMemberCatalog: loadMemberCatalog,
                  ensureMemberSettings: ensureMemberSettings,
                  setFinalOnly: setFinalOnly,
                  translate: translate,
                  setReturnMode: setReturnMode,
                  setReturnDuration: setReturnDuration
                }
              }
            }, KatyaSection)
          })
        })
      }, 'katya-steps: settings page')

      ctx.effect(function () {
        return installReturnToPrompt()
      }, 'katya-steps: return to prompt')
    }

    return { name: 'katya-steps', inject: inject, apply: apply }
  }
})
