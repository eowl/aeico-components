import AeicoComponent from '../aeico-component';
import type { InferProps, Props } from 'aeico';
import { html } from 'aeico';
import variables from '../styles/variables.css';
import type { TableColumnAlign } from './defines';

/**
 * Data cell for `ae-table`'s sub-element markup mode. Must live inside an
 * `ae-table-row`. Its slot content is rendered into the table cell verbatim,
 * so rich content (links, badges, any component) is supported.
 *
 * @example
 * ```html
 * <ae-table-row>
 *   <ae-table-cell><a href="/users/1">Alice</a></ae-table-cell>
 * </ae-table-row>
 * ```
 */
class TableCell extends AeicoComponent {
  static props: Props = {
    align: { type: String },
  };

  declare align?: TableColumnAlign;

  protected static styles = [variables];

  protected render() {
    return html(({ slot }) => {
      slot();
    });
  }
}

TableCell.define('table-cell');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table-cell': TableCell;
  }
}

export default TableCell;
export type TableCellProps = InferProps<typeof TableCell>;
