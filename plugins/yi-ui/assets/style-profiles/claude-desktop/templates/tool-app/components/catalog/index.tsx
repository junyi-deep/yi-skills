import { motion } from 'motion/react'
import {
  Library,
  Compass,
  MessagesSquare,
  FolderClosed,
  FileText,
  Presentation,
  PanelsTopLeft,
  X,
  ArrowUpRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  navClass,
  railItem,
  iconClass,
  dialogClass,
  drafts,
  projects,
  entrance,
  type View,
} from '../../desk'
const icons = [FileText, Presentation, PanelsTopLeft]

export default function Catalog({ s, desk }: View) {
  const library = s.catalog === 'library'
  function close() {
    desk.patch({ catalog: null })
  }
  return (
    <div className="mt-3">
      <Button
        variant="ghost"
        className={navClass}
        data-tip="浏览全部会话和项目"
        onClick={() => desk.patch({ catalog: 'library' })}
      >
        <Library aria-hidden />
        资料库
      </Button>
      <Button
        variant="ghost"
        className={navClass}
        data-tip="探索可用的创作任务"
        onClick={() => desk.patch({ catalog: 'explore' })}
      >
        <Compass aria-hidden />
        探索
      </Button>
      <Dialog
        open={s.catalog !== null}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <DialogContent className={dialogClass} showCloseButton={false}>
          <motion.div
            initial={entrance(s.reduced)}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: s.reduced ? 0 : 0.16 }}
            className="p-4"
          >
            <div className="mb-1 flex items-center justify-between">
              <DialogTitle>{library ? '资料库' : '探索'}</DialogTitle>
              <Button
                variant="ghost"
                aria-label="关闭"
                className={iconClass}
                data-tip="关闭"
                onClick={close}
              >
                <X aria-hidden />
              </Button>
            </div>
            <DialogDescription className="mb-4 text-sm text-muted-foreground">
              {library ? '查看当前页面中的会话和项目。' : '选择任务生成可编辑的草稿，确认后再发送。'}
            </DialogDescription>
            {library ? (
              <Tabs defaultValue="threads">
                <TabsList className="pointer-coarse:min-h-12">
                  <TabsTrigger value="threads" className="pointer-coarse:min-h-11">
                    全部会话
                  </TabsTrigger>
                  <TabsTrigger value="projects" className="pointer-coarse:min-h-11">
                    项目
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="threads">
                  {s.threads.map((item) => (
                    <Button
                      key={item.id}
                      variant="ghost"
                      className={railItem}
                      data-tip={'打开会话：' + item.title}
                      onClick={() => desk.open(item)}
                    >
                      <MessagesSquare aria-hidden />
                      <span className="truncate">{item.title}</span>
                    </Button>
                  ))}
                </TabsContent>
                <TabsContent value="projects">
                  {projects.map((name) => (
                    <Button
                      key={name}
                      variant="ghost"
                      className={railItem}
                      data-tip={'打开项目：' + name}
                      onClick={() => desk.open(null, name)}
                    >
                      <FolderClosed aria-hidden />
                      {name}
                    </Button>
                  ))}
                </TabsContent>
              </Tabs>
            ) : (
              drafts.map(([label, draft], i) => {
                const Icon = icons[i]
                return (
                  <Button
                    key={label}
                    variant="ghost"
                    className={railItem + ' text-left whitespace-normal'}
                    aria-label={'起草' + label}
                    data-tip={'将' + label + '任务填入输入区'}
                    onClick={() => desk.createDraft(draft)}
                  >
                    <Icon aria-hidden />
                    <span className="grid flex-1 gap-1">
                      <b className="font-medium">起草{label}</b>
                      <small className="text-muted-foreground">{draft}</small>
                    </span>
                    <ArrowUpRight aria-hidden />
                  </Button>
                )
              })
            )}
          </motion.div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
