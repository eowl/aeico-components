import AeicoComponent from '../aeico-component';
import { html } from 'aeico';
import variables from '../styles/variables.css';

/**
 * Column header container for `ae-table`'s sub-element markup mode. Holds
 * `ae-table-head-cell` elements; presence of this container switches the
 * table into sub-element markup mode.
 */
class TableHead extends AeicoComponent {
  protected static styles = [variables];

  protected render() {
    return html(({ slot }) => {
      slot();
    });
  }
}

TableHead.define('table-head');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table-head': TableHead;
  }
}

export default TableHead;
