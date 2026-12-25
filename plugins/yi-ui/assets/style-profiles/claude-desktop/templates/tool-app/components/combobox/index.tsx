import { Input } from '@/components/ui/input'
export default function Combobox() {
  return (
    <div className="combobox">
      <Input
        id="layout"
        role="combobox"
        aria-autocomplete="list"
        aria-controls="layout-options"
        aria-expanded="false"
        autoComplete="off"
        defaultValue="对话"
        data-tip="选择默认布局"
      />
      <ul id="layout-options" role="listbox" aria-label="可选布局" hidden />
    </div>
  )
}
