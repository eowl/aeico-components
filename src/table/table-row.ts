import AeicoComponent from '../aeico-component';
import { html } from 'aeico';
import variables from '../styles/variables.css';

/**
 * Row container for `ae-table`'s sub-element markup mode. Holds
 * `ae-table-cell` elements and must live inside an `ae-table-body`.
 */
class TableRow extends AeicoComponent {
  protected static styles = [variables];

  protected render() {
    return html(({ slot }) => {
      slot();
    });
  }
}

TableRow.define('table-row');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table-row': TableRow;
  }
}

export default TableRow;
