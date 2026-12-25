import { Badge } from '@/components/ui/badge'
export default function Status({ id }: { id?: string }) {
  return <Badge variant="outline" id={id} className="compact-status shrink-0" role="status" />
}
