import { useLayoutEffect, createElement } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import Status from '../../components/status/index'
import { register } from './controller.js'
export default function Composer() {
  useLayoutEffect(register, [])
  return createElement(
    'yi-composer',
    { id: 'composer' },
    <>
      <form className="compose">
        <label className="sr-only" htmlFor="chat-prompt">
          输入任务
        </label>
        <Textarea id="chat-prompt" rows={1} placeholder="有问题，尽管问" />
        <div className="attachments" aria-label="已添加的附件" />
        <div className="compose-bar">
          <input className="sr-only" tabIndex={-1} type="file" multiple aria-label="选择附件" />
          <Button type="button" className="quiet attach" aria-label="添加附件" variant="ghost">
            <svg className="icon" aria-hidden="true">
              <use href="#yi-icon-plus" />
            </svg>
          </Button>
          <div className="compose-actions">
            <Status />
            <Button
              type="submit"
              className="compose-send"
              disabled
              aria-label="发送"
              data-tip="输入任务或添加附件后发送"
              variant="ghost"
            >
              <svg className="icon" aria-hidden="true">
                <use href="#yi-icon-arrow" />
              </svg>
            </Button>
          </div>
        </div>
      </form>
    </>,
  )
}
