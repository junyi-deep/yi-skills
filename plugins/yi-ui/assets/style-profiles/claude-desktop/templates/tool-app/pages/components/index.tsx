'use client'
import { useState, useEffect, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, Menu, Search, Sun, Moon, ChevronRight, CircleHelp } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import Combobox from '../../components/combobox/index'
import Feedback from '../../components/feedback/index'
import Preferences from '../../components/preferences/index'
import SettingsDialog from '../../components/settings-dialog/index'
import IconTooltip from '../../components/icon-tooltip/index'
import {
  createDesk,
  iconClass,
  sections,
  navClass,
  layouts,
  surface,
  control,
  headingClass,
  actionClass,
  serif,
  entrance,
  spring,
  instant,
  isInvalid,
} from '../../desk'
export default function DesignPreview() {
  const [desk] = useState(createDesk)
  const s = useSyncExternalStore(desk.subscribe, desk.get, desk.get)
  useEffect(() => desk.mount('settings'), [desk])
  const view = layouts.find((item) => item.id === s.workspace.layout)!
  const busy = s.request?.state === 'loading'
  return (
    <div className="min-h-dvh bg-background text-sm text-foreground antialiased">
      <IconTooltip />
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur-md">
        <a
          data-tip="返回工作区"
          aria-label="返回工作区"
          className={buttonVariants({ variant: 'ghost', className: iconClass })}
          href="../workspace/"
        >
          <ArrowLeft aria-hidden />
        </a>
        {s.mobile && (
          <Button
            variant="ghost"
            aria-label="菜单"
            data-tip="打开导航菜单"
            className={iconClass}
            onClick={() => desk.patch({ menu: true, query: '' })}
          >
            <Menu aria-hidden />
          </Button>
        )}
        <b className={serif + ' text-lg'}>Claude</b>
        <div className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            aria-label="查找章节"
            data-tip="查找章节（Ctrl 或 ⌘ + K）"
            id="command-open"
            className={iconClass}
            onClick={() => desk.patch({ command: true, query: '', selected: -1 })}
          >
            <Search aria-hidden />
          </Button>
          <Button
            variant="ghost"
            aria-label="深色主题"
            id="theme-toggle"
            data-tip={s.dark ? '切换浅色主题' : '切换深色主题'}
            aria-pressed={s.dark}
            className={iconClass}
            onClick={desk.toggleTheme}
          >
            {s.dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1030px] gap-12 px-4 py-8 sm:px-7">
        {!s.mobile && (
          <aside className="rail sticky top-20 h-fit w-44 shrink-0">
            <nav aria-label="页面导航">
              {sections.map(([id, name]) => (
                <a
                  key={id}
                  className={buttonVariants({
                    variant: 'ghost',
                    className: navClass + ' aria-[current=location]:bg-[var(--yi-accent-soft)]',
                  })}
                  aria-current={s.page === id ? 'location' : undefined}
                  href={'#' + id}
                >
                  {name}
                </a>
              ))}
            </nav>
          </aside>
        )}
        <main className="min-w-0 flex-1 space-y-8 pb-20 [&>section]:scroll-mt-20">
          <section id="workspace">
            <h1 className={serif + ' mb-5 text-[32px] font-medium tracking-tight'}>设计预览</h1>
            <div className={surface + ' grid gap-6 sm:grid-cols-[1.2fr_1fr]'}>
              <form
                noValidate
                className="grid min-w-0 gap-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  desk.saveWorkspace()
                }}
              >
                <h2 className={headingClass}>工作区设置</h2>
                <Label htmlFor="workspace-name">工作区名称</Label>
                <Input
                  id="workspace-name"
                  required
                  maxLength={50}
                  value={s.workspace.name}
                  onChange={(e) => desk.edit({ name: e.target.value })}
                  className={control}
                />
                <Label htmlFor="layout">默认布局</Label>
                <Combobox s={s} desk={desk} />
                {s.invalid && (
                  <p className="text-sm text-destructive" role="alert">
                    请从列表中选择一种布局。
                  </p>
                )}
                <Collapsible open={s.advanced} onOpenChange={(advanced) => desk.patch({ advanced })}>
                  <CollapsibleTrigger
                    className="group flex h-8 items-center gap-1 text-muted-foreground hover:text-foreground pointer-coarse:h-11"
                    data-tip={s.advanced ? '收起高级设置' : '展开高级设置'}
                  >
                    <ChevronRight
                      className="size-4 transition-transform group-aria-expanded:rotate-90"
                      aria-hidden
                    />
                    高级设置
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <Label className="my-2 flex items-center gap-2">
                      <Checkbox
                        id="restore-view"
                        checked={s.workspace.restore}
                        aria-label="打开时恢复上次视图"
                        data-tip="自动恢复上次视图"
                        onCheckedChange={(value) => desk.edit({ restore: Boolean(value) })}
                      />
                      打开时恢复上次视图
                    </Label>
                  </CollapsibleContent>
                </Collapsible>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" className={actionClass}>
                    保存工作区
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    id="reset-open"
                    className={actionClass}
                    onClick={() => desk.patch({ reset: true })}
                  >
                    重置
                  </Button>
                  <Feedback id="save-status" value={s.saved} reduced={s.reduced} />
                </div>
              </form>
              <div className="flex min-w-0 flex-col gap-3 rounded-xl bg-muted p-4">
                <div className="flex items-center justify-between">
                  <h2 className={headingClass}>布局预览</h2>
                  <Popover>
                    <PopoverTrigger
                      render={<Button variant="ghost" className={iconClass} />}
                      aria-label="布局说明"
                      data-tip="查看布局说明"
                    >
                      <CircleHelp aria-hidden />
                    </PopoverTrigger>
                    <PopoverContent className="rounded-xl text-sm">
                      <p id="layout-help">{view.hint}</p>
                    </PopoverContent>
                  </Popover>
                </div>
                <div
                  id="diagram"
                  data-layout={view.id}
                  aria-hidden
                  className="flex min-h-32 flex-1 gap-2 rounded-lg border border-border bg-card p-2"
                >
                  <motion.span
                    initial={false}
                    className="rounded-md bg-muted"
                    animate={{ width: view.id === 'master-detail' ? '43%' : '24%' }}
                    transition={s.reduced ? instant : spring}
                  />
                  <div className="flex flex-1 flex-col gap-2 p-2">
                    {[0, 1, 2, 3].map((n) => (
                      <motion.span
                        key={n}
                        className="rounded-md bg-[var(--yi-accent-soft)]"
                        animate={{
                          height: view.id === 'settings' ? 22 : 8,
                          width: view.id === 'conversation' && n % 2 ? '72%' : '100%',
                        }}
                        transition={s.reduced ? instant : spring}
                      />
                    ))}
                  </div>
                </div>
                <p id="layout-summary" className="text-xs text-muted-foreground">
                  {view.label} · {view.summary}
                </p>
              </div>
            </div>
          </section>
          <section id="foundations" className="space-y-3">
            <h2 className={headingClass}>设计基础</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {s.palette.map(([name, value]) => (
                <Button
                  key={name}
                  variant="ghost"
                  className="grid h-auto justify-stretch gap-1 rounded-xl border border-border bg-card p-2 text-left"
                  aria-label={'复制' + name + '色值 ' + value}
                  data-tip={'复制' + name + '色值 ' + value}
                  onClick={() => desk.copy(value)}
                >
                  <span
                    className="mb-1 h-10 rounded-lg border border-border"
                    style={{ background: value }}
                  />
                  {name}
                  <code className="text-xs text-muted-foreground">{value}</code>
                </Button>
              ))}
            </div>
            <p className={serif + ' pt-2 text-2xl'}>让思路更清晰的工作区</p>
            <div
              className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground"
              aria-label="间距"
            >
              {[4, 8, 12, 16, 24, 32].map((n) => (
                <span key={n} className="flex items-center gap-1">
                  <i className="h-2 bg-primary/70" style={{ width: n }} />
                  {n}
                </span>
              ))}
            </div>
          </section>
          <section id="components" className={surface + ' space-y-4'}>
            <h2 className={headingClass}>组件</h2>
            <div className="flex flex-wrap gap-2">
              {['主要操作', '次要操作', '已禁用'].map((name, i) => (
                <Button
                  key={name}
                  variant={i ? 'outline' : 'default'}
                  disabled={i === 2}
                  className={actionClass}
                  onClick={() => desk.toast('已执行' + name)}
                >
                  {name}
                </Button>
              ))}
            </div>
            <Label htmlFor="example-input">工作区网址</Label>
            <Input
              id="example-input"
              className={control}
              value={s.sampleUrl}
              onChange={(e) => desk.patch({ sampleUrl: e.target.value })}
              placeholder="https://"
              aria-invalid={isInvalid(s.sampleUrl)}
            />
            {isInvalid(s.sampleUrl) && (
              <p id="example-error" className="text-destructive">
                请输入以 https:// 开头的完整网址。
              </p>
            )}
          </section>
          <section id="feedback" className={surface + ' space-y-3'}>
            <h2 className={headingClass}>反馈与动效</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button disabled={busy} className={actionClass} onClick={() => desk.simulate(false)}>
                发起请求
              </Button>
              <Feedback id="request-status" value={s.request} reduced={s.reduced} />
            </div>
            <Collapsible open={s.tests} onOpenChange={(tests) => desk.patch({ tests })}>
              <CollapsibleTrigger
                data-tip={s.tests ? '收起请求测试选项' : '展开请求测试选项'}
                className="group flex h-8 items-center gap-1 text-muted-foreground hover:text-foreground pointer-coarse:h-11"
              >
                <ChevronRight
                  className="size-4 transition-transform group-aria-expanded:rotate-90"
                  aria-hidden
                />
                请求测试选项
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Button
                  variant="outline"
                  className={actionClass}
                  disabled={busy}
                  onClick={() => desk.simulate(true)}
                >
                  模拟失败
                </Button>
              </CollapsibleContent>
            </Collapsible>
            <Button
              variant="outline"
              aria-expanded={s.activity}
              className={actionClass}
              onClick={() => desk.patch({ activity: !s.activity })}
            >
              {s.activity ? '隐藏活动' : '显示活动'}
            </Button>
            <AnimatePresence>
              {s.activity && (
                <motion.p
                  id="motion-panel"
                  className="rounded-lg bg-muted p-3"
                  initial={entrance(s.reduced)}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: s.reduced ? 0 : 0.18 }}
                >
                  {s.workspace.name}已就绪
                </motion.p>
              )}
            </AnimatePresence>
          </section>
          <section id="settings" className={surface + ' space-y-4'}>
            <h2 className={headingClass}>预览设置</h2>
            <Preferences desk={desk} s={s} />
          </section>
        </main>
      </div>
      <SettingsDialog desk={desk} s={s} />
      <AnimatePresence>
        {s.toast && (
          <motion.div
            id="toast"
            className="fixed right-4 bottom-4 z-[55] rounded-xl bg-foreground px-4 py-2 text-sm text-background"
            role="status"
            initial={entrance(s.reduced)}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: s.reduced ? 0 : 0.16 }}
          >
            {s.toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
