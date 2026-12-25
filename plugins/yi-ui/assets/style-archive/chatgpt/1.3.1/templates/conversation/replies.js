const modes = {
  chat: {
    name: '对话', title: '今天想聊什么？', detail: '先问一个问题，或请工作台帮你梳理一段材料。',
    tasks: ['梳理一个复杂问题', '整理一段访谈笔记', '为明天列出三个要点'],
    reply: ['先确定你希望这次得到什么。', '把现状、约束和待确认的问题分别写下。', '从信息最明确的一项开始，记录一个可验证的下一步。'],
  },
  work: {
    name: '工作', title: '今天要完成什么？', detail: '定义要完成的内容、材料和检查标准，再逐步推进。',
    tasks: ['整理一次产品调研', '生成交付检查清单', '规划本周的工作'],
    reply: ['我会先整理目标和已有材料。', '然后列出可并行处理的任务与需要确认的决策。', '最后用交付标准检查结果，并列出仍待解决的问题。'],
  },
  code: {
    name: '代码', title: '要改哪段代码？', detail: '描述代码行为、期望结果和能够复现的例子。',
    tasks: ['定位一个样式回归', '整理模块边界', '拟定测试用例'],
    reply: ['先复现问题并定位正常入口。', '在相关的实现处做一个可验证的小改动。', '用回归场景与原有测试核对行为，再总结影响范围。'],
  },
};

export function getMode(id) { return modes[id] ?? modes.chat; }
export function isMode(id) { return Object.hasOwn(modes, id); }

const reviews = {
  diagnose: ['先检查网络请求是否结束。', '如果加载中的 items 也初始化为 []，界面会短暂闪出空状态。'],
  inspect: ['这段示例只判断数组长度。', '数组为空时调用 renderEmptyState()，有数据时跳过。'],
  patch: ['示例改动：先处理加载和失败，再判断空列表。', 'if (loading) return renderLoading();\nif (error) return renderError();\nif (!items.length) return renderEmptyState();'],
  test: ['加载中：只显示加载提示。', '成功：空数组显示空状态，有数据时显示列表。', '请求失败：显示重试按钮，保留筛选条件。'],
};

export function simulateReply({ mode, files, review, update, done }) {
  const reduced = getComputedStyle(document.documentElement).getPropertyValue('--reply-step').trim() === '0ms';
  const body = mode === 'code' && reviews[review] || getMode(mode).reply;
  const parts = files.length ? ['已记录所选附件的名称。', ...body] : body;
  let cursor = 0;
  let timer;
  function next() {
    cursor = reduced ? parts.length : cursor + 1;
    update(parts.slice(0, cursor).join('\n'));
    if (cursor === parts.length) done();
    else timer = setTimeout(next, 420);
  }
  timer = setTimeout(next, reduced ? 70 : 480);
  return () => clearTimeout(timer);
}
