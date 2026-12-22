import type { InferProps } from 'aeico';
import styleVariables from '../styles/variables.css';
import colorCSS from '../styles/color.css';
import cardStyle from '../styles/components/card.css';
import AeicoComponent from '../aeico-component';
import { html } from 'aeico';
import type { CardVariant, CardColor } from './defines';
import { prop } from 'aeico';

class Card extends AeicoComponent {
  protected static styles = [styleVariables, colorCSS, cardStyle];

  @prop({ type: String })
  accessor color: CardColor = 'default';

  @prop({ type: String })
  accessor variant: CardVariant = 'filled';

  protected render() {
    return html(({ div, header, footer, slot, span }) => {
      div({ className: 'card', part: 'card' }, () => {
        header({ className: 'header', part: 'header' }, () => {
          span({ className: 'start' }, () => {
            slot({ name: 'header-start', '@slotchange': this._onSectionSlotChange });
          });
          span({ className: 'end' }, () => {
            slot({ name: 'header-end', '@slotchange': this._onSectionSlotChange });
          });
        });
        div({ className: 'body', part: 'body' }, () => {
          slot();
        });
        footer({ className: 'footer', part: 'footer' }, () => {
          span({ className: 'start' }, () => {
            slot({ name: 'footer-start', '@slotchange': this._onSectionSlotChange });
          });
          span({ className: 'end' }, () => {
            slot({ name: 'footer-end', '@slotchange': this._onSectionSlotChange });
          });
        });
      });
    });
  }

  private _onSectionSlotChange = (): void => {
    const hasHeader = ['header-start', 'header-end'].some((name) =>
      this._slotHasContent(name),
    );
    const hasFooter = ['footer-start', 'footer-end'].some((name) =>
      this._slotHasContent(name),
    );
    this.toggleAttribute('has-header', hasHeader);
    this.toggleAttribute('has-footer', hasFooter);
  }

  private _slotHasContent(name: string): boolean {
    const slotEl = this.shadowRoot?.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
    
    return !!slotEl && slotEl.assignedNodes({ flatten: true }).length > 0;
  }
}

Card.define('card');

declare global {
  interface HTMLElementTagNameMap {
    'ae-card': Card;
  }
}

export default Card;
export type CardProps = InferProps<typeof Card>;
