import AeicoComponent from '../aeico-component';
import type { InferProps, Props } from 'aeico';
import { html } from 'aeico';
import variables from '../styles/variables.css';
import type { TableColumnAlign } from './defines';

/**
 * Column header cell for `ae-table`'s sub-element markup mode. Must live inside
 * an `ae-table-head`. Its `column` attribute links it to the row data key,
 * `sortable` enables sorting, and its slot content is the column label.
 *
 * @example
 * ```html
 * <ae-table>
 *   <ae-table-head>
 *     <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
 *   </ae-table-head>
 * </ae-table>
 * ```
 */
class TableHeadCell extends AeicoComponent {
  static props: Props = {
    column: { type: String },
    sortable: { type: Boolean },
    align: { type: String },
    width: { type: String },
  };

  declare column?: string;
  declare sortable?: boolean;
  declare align?: TableColumnAlign;
  declare width?: string;

  protected static styles = [variables];

  protected render() {
    return html(({ slot }) => {
      slot();
    });
  }
}

TableHeadCell.define('table-head-cell');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table-head-cell': TableHeadCell;
  }
}

export default TableHeadCell;
export type TableHeadCellProps = InferProps<typeof TableHeadCell>;
