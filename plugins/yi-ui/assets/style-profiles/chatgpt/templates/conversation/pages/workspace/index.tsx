'use client'
import { useState, useEffect, useSyncExternalStore, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import {
  PanelLeft,
  FolderOpen,
  X,
  ChevronsUpDown,
  MessageSquare,
  SquareTerminal,
  SquarePen,
  Copy,
  Check,
  MessageCircleDashed,
  Lightbulb,
  NotepadText,
  ListChecks,
} from 'lucide-react'
import { createWorkspace, recent, modes, copy, type Session } from '../../workspace'
import {
  curve,
  focusInput,
  iconButton,
  itemClass,
  menuPanel,
  observeAppearance,
  appearance,
} from '../../appearance'
import IconTooltip from '../../components/icon-tooltip/index'
import ModeSwitch from '../../components/mode-switch/index'
import Usage from '../../components/usage/index'
import Recents from '../../components/recents/index'
import Context from '../../components/context/index'
import Composer from '../../components/composer/index'
import Finder from '../../components/finder/index'
export default function Workspace() {
  const [actions] = useState(() => createWorkspace())
  const state = useSyncExternalStore(actions.subscribe, actions.snapshot, actions.snapshot)
  const [{ reduce }, setPrefs] = useState(appearance)
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 740)
  const [rail, toggle] = useState(!narrow),
    [finder, find] = useState(false),
    [copied, mark] = useState(-1)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const thread = useRef<HTMLDivElement>(null)
  const code = state.mode === 'code',
    drawer = narrow && rail
  useEffect(() => observeAppearance(setPrefs), [])
  useEffect(() => {
    const query = matchMedia('(max-width:740px)')
    const abort = new AbortController()
    query.addEventListener(
      'change',
      () => {
        setNarrow(query.matches)
        toggle(!query.matches)
      },
      { signal: abort.signal },
    )
    window.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault()
          find(true)
        }
        if (
          e.key === 'Escape' &&
          !e.defaultPrevented &&
          query.matches &&
          document.getElementById('toggle-sidebar')?.getAttribute('aria-expanded') === 'true' &&
          !document.querySelector('[role=dialog],[role=menu]')
        )
          dismissDrawer()
      },
      { signal: abort.signal },
    )
    return () => {
      abort.abort()
      clearTimeout(copyTimer.current)
      actions.dispose()
    }
  }, [actions])
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight
  }, [state.session])
  function dismissDrawer() {
    toggle(false)
    document.getElementById('toggle-sidebar')?.focus()
  }
  function enterProject(name?: string) {
    actions.project(name)
    if (narrow) toggle(false)
    focusInput()
  }
  function pick(item?: Session) {
    if (item) actions.restore(item)
    else actions.fresh()
    find(false)
    if (narrow) toggle(false)
    focusInput()
  }
  async function copyReply(text: string, index: number) {
    if (await copy(text, actions)) {
      mark(index)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => mark(-1), 1350)
    }
  }
  return (
    <div className="yi-conversation relative flex h-dvh overflow-hidden bg-background text-sm text-foreground antialiased">
      <IconTooltip />
      <div className="absolute top-0 left-0 z-40 flex h-12 items-center gap-1 px-2">
        <Button
          variant="ghost"
          size="icon-sm"
          id="toggle-sidebar"
          className={iconButton}
          aria-label="侧栏"
          aria-expanded={rail}
          data-tip={rail ? '收起侧栏' : '展开侧栏'}
          onClick={() => toggle(!rail)}
        >
          <PanelLeft aria-hidden className="size-[17px]" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            id="application-menu"
            aria-label="切换应用"
            data-tip="在 ChatGPT 和 Codex 之间切换"
            className="flex h-8 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-[14px] font-semibold tracking-tight hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {code ? 'Codex' : 'ChatGPT'}
            <ChevronsUpDown aria-hidden className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className={menuPanel}>
            <DropdownMenuRadioGroup
              value={code ? 'code' : 'chat'}
              onValueChange={(v) => {
                actions.change(v === 'code' ? 'code' : 'chat')
                if (narrow) toggle(false)
              }}
            >
              <DropdownMenuRadioItem
                closeOnClick
                value="chat"
                className={itemClass}
                data-tip="切换至对话和工作"
              >
                <MessageSquare aria-hidden />
                ChatGPT
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                closeOnClick
                value="code"
                className={itemClass}
                data-tip="切换至代码工作台"
              >
                <SquareTerminal aria-hidden />
                Codex
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {drawer && (
        <Button
          variant="ghost"
          aria-label="关闭侧栏遮罩"
          data-tip="收起侧栏"
          className="fixed inset-0 z-20 h-full w-full rounded-none bg-[var(--yi-scrim)] hover:bg-[var(--yi-scrim)] dark:hover:bg-[var(--yi-scrim)]"
          onClick={dismissDrawer}
        />
      )}
      <AnimatePresence initial={false}>
        {rail && (
          <motion.aside
            aria-label="工作台导航"
            className={
              'sidebar z-30 shrink-0 overflow-hidden border-r border-border/55 bg-muted pt-12 ' +
              (narrow ? 'fixed inset-y-0 left-0 shadow-xl' : 'relative')
            }
            initial={{ width: 0 }}
            animate={{ width: 248 }}
            exit={{ width: 0 }}
            transition={curve(reduce, 0.23)}
          >
            <Recents
              key={String(code)}
              state={state}
              actions={actions}
              reduce={reduce}
              find={() => find(true)}
              pick={pick}
              project={enterProject}
            />
          </motion.aside>
        )}
      </AnimatePresence>
      <main inert={drawer} className="flex min-w-0 flex-1 flex-col">
        <header
          className={
            'relative flex min-h-12 shrink-0 items-center justify-end gap-1 px-3 ' +
            (!rail ? 'pl-36' : '')
          }
        >
          {!rail && (
            <Button
              variant="ghost"
              className={iconButton}
              aria-label="新建任务"
              data-tip="新建任务"
              onClick={() => pick()}
            >
              <SquarePen aria-hidden />
            </Button>
          )}
          {!code && (
            <Button
              variant="ghost"
              className={iconButton + ' aria-pressed:bg-[var(--yi-accent-soft)]'}
              aria-pressed={state.temporary}
              data-tip={state.temporary ? '退出临时对话' : '临时对话不保留历史'}
              aria-label="临时对话"
              onClick={actions.toggleTemporary}
            >
              <motion.span animate={{ rotate: state.temporary ? -20 : 0 }} transition={curve(reduce)}>
                <MessageCircleDashed aria-hidden />
              </motion.span>
            </Button>
          )}
          <Usage reduce={reduce} />
        </header>
        {state.project && (
          <motion.div
            key={state.project}
            className="mb-1 flex justify-center"
            initial={reduce ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={curve(reduce)}
          >
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 rounded-full bg-muted px-3 font-medium hover:bg-accent dark:hover:bg-accent"
              aria-label="退出项目"
              data-tip={'退出“' + state.project + '”，返回全部任务'}
              onClick={() => enterProject()}
            >
              <FolderOpen className="size-3.5" aria-hidden />
              {state.project}
              <X className="size-3.5" aria-hidden />
            </Button>
          </motion.div>
        )}
        <div ref={thread} className="min-h-0 flex-1 overflow-y-auto">
          <div
            className={
              'mx-auto flex min-h-full w-full max-w-[790px] flex-col px-3 sm:px-6 ' +
              (!state.session ? 'justify-center pb-[7vh]' : '')
            }
          >
            {state.session ? (
              <section aria-label="任务消息" className="space-y-6 py-6">
                <h1 className="sr-only">{state.session.title}</h1>
                {state.session.messages.map(({ text, role }, i) => (
                  <motion.article
                    key={state.session!.id + i}
                    initial={reduce ? false : { opacity: 0.2, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={curve(reduce)}
                    className={
                      role === 'user'
                        ? 'ml-auto w-fit max-w-[85%] rounded-[var(--yi-radius-bubble)] bg-muted px-4 py-2.5'
                        : ''
                    }
                  >
                    <p className="text-[15px] leading-[1.65] whitespace-pre-wrap wrap-anywhere">
                      {text}
                    </p>
                    {role === 'assistant' && (
                      <Button
                        variant="ghost"
                        className={iconButton + ' mt-1 text-muted-foreground'}
                        aria-label="复制回复"
                        data-tip={copied === i ? '已复制' : '复制回复'}
                        onClick={() => copyReply(text, i)}
                      >
                        {copied === i ? <Check aria-hidden /> : <Copy aria-hidden />}
                      </Button>
                    )}
                  </motion.article>
                ))}
              </section>
            ) : (
              <>
                <motion.h1
                  key={state.mode + state.temporary}
                  className="mb-6 text-center text-[26px] leading-tight font-medium tracking-tight sm:text-[29px]"
                  initial={reduce ? false : { opacity: 0.35, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={curve(reduce)}
                >
                  {state.temporary ? '临时对话' : modes[state.mode].title}
                </motion.h1>
              </>
            )}
            <div
              className={
                'w-full min-w-0 ' +
                (state.session ? 'sticky bottom-0 mt-auto bg-background pt-2 pb-4' : '')
              }
            >
              {!code && !state.temporary && (
                <div className="mb-3 flex justify-center">
                  <ModeSwitch value={state.mode} reduce={reduce} change={actions.change} />
                </div>
              )}
              <Context key={state.mode} state={state} actions={actions} reduce={reduce} />
              <Composer state={state} actions={actions} reduce={reduce} />
            </div>
            {!state.session && (
              <div className="mt-4 flex flex-wrap justify-center gap-1">
                {modes[state.mode].tasks.map((name, i) => {
                  const Icon = [Lightbulb, NotepadText, ListChecks][i]
                  return (
                    <Button
                      variant="ghost"
                      size="sm"
                      key={name}
                      className="h-8 gap-1.5 rounded-full px-3 text-xs font-normal text-muted-foreground"
                      data-tip={'将“' + name + '”填入输入框'}
                      onClick={() => {
                        actions.edit({ ...state.draft, text: name })
                        focusInput()
                      }}
                    >
                      <Icon aria-hidden className="size-[15px]" />
                      {name}
                    </Button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        <p className="shrink-0 px-3 pb-2 text-center text-[11px] text-muted-foreground">
          {state.temporary ? '当前对话不会写入历史' : '本地演示 · 附件仅记录文件名'}
        </p>
      </main>
      {finder && (
        <Finder open={finder} change={find} pick={pick} items={recent(state)} reduce={reduce} />
      )}
    </div>
  )
}
