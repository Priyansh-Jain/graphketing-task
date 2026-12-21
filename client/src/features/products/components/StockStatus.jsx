import { Badge } from '@/components/ui/Badge';
import { LOW_STOCK_THRESHOLD } from '@/lib/constants';

/** "In stock", "Only 3 left" or "Out of stock". */
export function StockStatus({ stock }) {
  if (stock === 0) return <Badge tone="danger">Out of stock</Badge>;
  if (stock < LOW_STOCK_THRESHOLD) return <Badge tone="warning">Only {stock} left</Badge>;
  return <Badge tone="success">In stock</Badge>;
}
