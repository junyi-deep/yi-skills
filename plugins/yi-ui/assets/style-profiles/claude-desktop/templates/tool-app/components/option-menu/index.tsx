import { Button } from '@/components/ui/button'
export default function OptionMenu() {
  return (
    <div className="option-menu" id="mode-menu" popover="auto" role="menu" aria-label="回复方式">
      <Button
        type="button"
        role="menuitemradio"
        aria-checked="true"
        data-value="balanced"
        data-tip="使用均衡回复方式"
        variant="ghost"
      >
        <svg className="icon" aria-hidden="true">
          <use href="#yi-icon-layers" />
        </svg>
        <strong>均衡</strong>
        <small>先给结论，再补背景</small>
      </Button>
      <Button
        type="button"
        role="menuitemradio"
        aria-checked="false"
        data-value="brief"
        data-tip="使用简洁回复方式"
        variant="ghost"
      >
        <svg className="icon" aria-hidden="true">
          <use href="#yi-icon-brief" />
        </svg>
        <strong>简洁</strong>
        <small>只列出最需要的信息</small>
      </Button>
      <Button
        type="button"
        role="menuitemradio"
        aria-checked="false"
        data-value="detailed"
        data-tip="使用深入回复方式"
        variant="ghost"
      >
        <svg className="icon" aria-hidden="true">
          <use href="#yi-icon-book" />
        </svg>
        <strong>深入</strong>
        <small>展开假设、边界和后续步骤</small>
      </Button>
    </div>
  )
}
