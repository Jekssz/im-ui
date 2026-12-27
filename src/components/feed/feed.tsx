import { Card } from './card';
import { Page } from './page/page';
import { FeedChartList } from './chart/list';

export type {
  FeedChartListColumn,
  FeedChartListColumnVisibilityProps,
  FeedChartListPaginationProps,
  FeedChartListRootProps,
  FeedChartListSort,
  FeedChartListSortDirection,
  FeedChartListTableProps,
} from './chart/list';

export const Feed = {
  Card: Card,
  Page: Page,
  Chart: {
    List: FeedChartList,
  },
}
