import AeicoComponent from '../aeico-component';
import { html } from 'aeico';
import variables from '../styles/variables.css';

/**
 * Data row container for `ae-table`'s sub-element markup mode. Holds
 * `ae-table-row` elements; sorting and pagination apply only to these rows.
 */
class TableBody extends AeicoComponent {
  protected static styles = [variables];

  protected render() {
    return html(({ slot }) => {
      slot();
    });
  }
}

TableBody.define('table-body');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table-body': TableBody;
  }
}

export default TableBody;
