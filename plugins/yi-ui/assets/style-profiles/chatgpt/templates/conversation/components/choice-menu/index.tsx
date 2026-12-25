import { Button } from '@/components/ui/button'
export default function ChoiceMenu() {
  return (
    <div id="review-menu" popover="auto" role="menu" aria-label="代码回复方式">
      <div role="group" aria-label="分析">
        <h3>分析</h3>
        <Button
          role="menuitemradio"
          aria-checked="false"
          data-value="diagnose"
          type="button"
          variant="ghost"
        >
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-search" />
          </svg>
          定位问题
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-check" />
          </svg>
        </Button>
        <Button
          role="menuitemradio"
          aria-checked="false"
          data-value="inspect"
          type="button"
          variant="ghost"
        >
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-book" />
          </svg>
          解释逻辑
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-check" />
          </svg>
        </Button>
      </div>
      <div role="group" aria-label="交付">
        <h3>交付</h3>
        <Button
          role="menuitemradio"
          aria-checked="false"
          data-value="patch"
          type="button"
          variant="ghost"
        >
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-code" />
          </svg>
          建议改动
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-check" />
          </svg>
        </Button>
        <Button
          role="menuitemradio"
          aria-checked="false"
          data-value="test"
          type="button"
          variant="ghost"
        >
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-list" />
          </svg>
          测试清单
          <svg className="icon" aria-hidden="true">
            <use href="#yi-icon-check" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
